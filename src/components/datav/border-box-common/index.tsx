import classnames from 'classnames';
import { useMemo, useRef, forwardRef } from 'react';
import useAutoResize from '@/service/hook/autoResize'
import styles from './index.scss';

type Props = {
    colorList?: string[]
    backgroundColor?: string
    [key: string]: any
}

const defaultColor = ['rgb(106,148,171)', '#2cf7fe']

const BorderBoxCommon: React.FC<Props> = forwardRef((props, ref) => {
    const { backgroundColor = 'transparent', colorList = defaultColor } = props;
    const { width, height, domRef } = useAutoResize(ref);

    return (
        <div 
            className={styles.container}
            ref={domRef}
        >
            <svg className={styles.svg} width={width} height={height}>
                <path
                    fill={backgroundColor}
                    stroke={colorList[0]}
                    d={`
                        M 5 20 L 5 10 L 12 3  L 60 3 L 68 10
                        L ${width - 20} 10 L ${width - 5} 25
                        L ${width - 5} ${height - 5} L 20 ${height - 5}
                        L 5 ${height - 20} L 5 20
                    `}
                />
            </svg>

            <div className={styles.content}>
                { props.children }
            </div>
        </div>
    )
})

export default BorderBoxCommon
