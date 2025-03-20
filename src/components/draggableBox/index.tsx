import React, { FC, useEffect, useState, useRef, useMemo } from 'react';
import { debounce } from 'lodash';
import type { IDrableEcho } from './config';

interface IProps {
    initPosition?: {
        right?: string; 
        left?: string
        top?: string
        bottom?: string
    }
    targetId: string
    zIndex: number
    onEcho: (info: IDrableEcho) => void
    [key: string]: any
}

const DraggableBox: FC<IProps> = (props) => {
    const { initPosition } = props
    const [position, setPosition] = useState(initPosition || { top: '0px', right: '0px' });
    /** 文档的宽高 */
    const containerRef = useRef<{
        width: number
        height: number
    } | null>(null);
    const [isDragging, setIsDragging] = useState<boolean>(false)

    /** 记录鼠标点击位置信息 */
    const mouseDownRef = useRef<{
        /**
         * @desc 记录下鼠标点击之后，产生的值
         * X和Y
         */
        x: number
        y: number
    } | null>(null)



    /**
     * @function
     * @desc 鼠标点击
     * @param event 
     */
    const handleMouseDown = (event: MouseEvent) => {
        event.preventDefault();
        if (!mouseDownRef.current) {
            const target = event.target as HTMLElement;

            mouseDownRef.current = {
                x: event.clientX - target.offsetLeft,
                y: event.clientY - target.offsetTop
            };

            console.warn('鼠标点击位置', mouseDownRef.current)
        }

        /** 执行拖拽操作 */
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }

    /**
     * @function
     * @desc 构建位置参数
     * @param param0 
     */
    const buildPositionValue = ({
        x, y
    }: { x: string, y: string }): any => {
        const { right, left, top, bottom } = initPosition!;
        const result: any = {};
        if (right) {
            /** 如果存在right属性 */
            result['right'] = x;
        } else {
            result['left'] = x;
        }

        if (top) {
            result['top'] = y;
        } else {
            result['bottom'] = y;
        }

        return result;
    }

    /**
     * @function
     * @desc 目标元素移动中
     * @param event 
     */
    const handleMouseMove = (event: MouseEvent) => {
        const { x, y } = mouseDownRef.current!;
        const { right, left, top, bottom } = initPosition!;
        let xValue = right !== undefined ? (-(event.clientX - x)) : (event.clientX - x);
        let yValue = top !== undefined ? (event.clientY - y) : (-(event.clientY - y));
        
        const innerChildren = document.querySelector(`#${props.targetId}`);
        const { clientHeight, clientWidth } = innerChildren!;
        
        const maxX = containerRef.current!.width - clientWidth;
        xValue = xValue < 0 ? 0 : xValue;
        xValue = xValue > maxX ? maxX : xValue;

        const maxY = containerRef.current!.height - clientHeight;
        yValue = yValue < 0 ? 0 : yValue;
        yValue = yValue > maxY ? maxY : yValue;

        setIsDragging(true);
        setPosition(buildPositionValue({
            x: `${xValue}px`,
            y: `${yValue}px`
        }))

        props.onEcho && props.onEcho({
            action: 'isMoving'
        });
    }

    /**
     * @function
     * @desc 鼠标松开，结束拖拽
     */
    const handleMouseUp = () => {
        setIsDragging(false);
        document.removeEventListener('mousemove', handleMouseMove);
        setTimeout(() => {
            props.onEcho && props.onEcho({
                action: 'movingStop'
            });
        }, 100);
    }

    /**
     * @function
     * @desc 更新画布宽高的ref
     * @returns 
     */
    const updateContainerRef = () => {
        const contianerDom = document.documentElement;
        const width  = contianerDom.clientWidth;
        const height = contianerDom.clientHeight;
        containerRef.current = {
            width, height
        };
        mouseDownRef.current = null;
    }

    /**
     * @function
     * @desc 监听页面发生变化
     */
    const debounceListenWindowResize = debounce(() => {
        updateContainerRef();
    }, 200);

    useEffect(() => {
        debounceListenWindowResize();
        window.addEventListener('resize', debounceListenWindowResize);

        return () => {
            window.removeEventListener('resize', debounceListenWindowResize);
        }
    }, [])

    return (
        <div 
            className='DraggableBox'
            //@ts-ignore
            onMouseDown={handleMouseDown}
            style={{
                zIndex: props.zIndex || 1000,
                position: 'fixed',
                ...position,
                opacity: `${isDragging? 0.5 : 1}`,
            }}
        >
            {props.children}
        </div>  
    ) 
} 

export default DraggableBox
