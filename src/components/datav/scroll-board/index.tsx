import { useEffect, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import appStore from '@/store/appStore';
import styles from './index.scss';
import classNames from 'classnames';

interface IScrollBoardProps {
    id?: string
    stepTime?: number
    start?: number
    end?: number
    stepCount: number
    className?: any
    [key: string]: any
}

const ScrollBoard = (props: IScrollBoardProps) => {
    const { start = 1, stepTime = 1500, stepCount = 5 } = props;
    /** 运行状态 */
    const [animateAction, setAnimateAction] = useState<'moving' | 'stop'>('moving')
    /** 滚动位置信息 */
    const [translateY, setTranslateY] = useState<number>(start);
    const translateYRef = useRef<number>(start);
    /** 定时器 */
    const timerRef = useRef<NodeJS.Timer | null>(null);
    /** 走完一圈需要运行的次数 */
    // const stepNumRef = useRef<number>(5);
    // const endRef = useRef<number>(40)

    const handleMouseOver = () => {
        setAnimateAction('stop')
    }

    const handleMouseLeave = () => {
        setAnimateAction('moving')
    }

    /**
     * @function
     * @desc 更新步骤数
     */
    const updateStepNum = () => {
        const containerDom = document.querySelector(`#${props.id}`);
        const stepOneMovePx = containerDom!.clientHeight / stepCount;

        return {
            stepOneMovePx,
            maxMovePx: -containerDom!.clientHeight
        };
    }

    const animateMoving = () => {
        timerRef.current && clearInterval(timerRef.current);

        const { stepOneMovePx, maxMovePx } = updateStepNum();
        const nextTimerRef = setInterval(() => {
            let nextTranslateY = translateYRef.current - stepOneMovePx;

            if (nextTranslateY <= maxMovePx) {
                nextTranslateY = start;
            }
            setTranslateY(nextTranslateY);
            translateYRef.current = nextTranslateY;
        }, stepTime);

        timerRef.current = nextTimerRef;
    }

    useEffect(() => {
        if (appStore.resizeChange.time > 0) {
            if (animateAction === 'moving') {
                setTranslateY(0);
                translateYRef.current = 0;
                animateMoving();
            }
        }
    }, [appStore.resizeChange])
    
    useEffect(() => {
        if (animateAction === 'moving') {
            animateMoving();
        } else {
            timerRef.current && clearInterval(timerRef.current);
        }
    }, [animateAction])

    return (
        <div 
            className={classNames(styles.ScrollBoard, props.className)}
            id={props.id}
        >
            <div 
                className={styles.animate}
                style={{
                    transform: `translateY(${translateY}px)`,
                }}
                onMouseOver={handleMouseOver}
                onMouseLeave={handleMouseLeave}
            >
                { props.children }
            </div>
        </div>
    )
}

export default observer(ScrollBoard)