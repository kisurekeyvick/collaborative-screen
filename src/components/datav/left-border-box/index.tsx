import { useMemo, useRef } from 'react';
import { fade } from '@jiaminghi/color'
import './index.scss';

type Props = { 
    width: number
    height: number
    backgroundColor?: string
    [key: string]: any
}

const defaultColor = ['#6586ec', '#2cf7fe']

const LeftBorderBox: React.FC<Props> = (props) => {
    const { width, height, backgroundColor = 'transparent', reverse = false } = props;

    return (
        <div className={`leftBorder-container ${reverse ? 'reverse' : ''}`}>
            <svg className='dv-border-svg-container' width={width} height={height}>
                <path
                    fill={backgroundColor}
                    stroke={defaultColor[0]}
                    d={`
                        M 5 20 L 5 10 L 12 3  L 60 3 L 68 10
                        L ${width - 20} 10 L ${width - 5} 25
                        L ${width - 5} ${height - 5} L 20 ${height - 5}
                        L 5 ${height - 20} L 5 20
                    `}
                />

                <path
                    fill='transparent'
                    strokeWidth='3'
                    strokeLinecap='round'
                    strokeDasharray='10, 5'
                    stroke={defaultColor[0]}
                    d='M 16 9 L 61 9'
                />

                <path
                    fill='transparent'
                    stroke={defaultColor[1]}
                    d='M 5 20 L 5 10 L 12 3  L 60 3 L 68 10'
                />

                <path
                    fill='transparent'
                    stroke={defaultColor[1]}
                    d={`M ${width - 5} ${height - 30} L ${width - 5} ${height - 5} L ${width - 30} ${height - 5}`}
                />
            </svg>
            <div className='leftBorder-container__content'>
                { props.children }
            </div>
        </div>
    )
}

export default LeftBorderBox
