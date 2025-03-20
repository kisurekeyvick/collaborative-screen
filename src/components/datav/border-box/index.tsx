import { useMemo, useRef, forwardRef } from 'react';
import useAutoResize from '@/service/hook/autoResize'
import './index.scss';

type Props = { 
    backgroundColor?: string
    [key: string]: any
}

const defaultColor = ['#2e6099', '#7ce7fd']

const BorderBox: React.FC<Props> = forwardRef((props, ref) => {
    const { width, height, domRef } = useAutoResize(ref)
    const { backgroundColor = 'transparent' } = props;

    return (
        <div className='border-container' ref={domRef}>
            <svg className='dv-border-svg-container' width={width} height={height}>
                {
                    width && height &&
                    <path
                        fill={backgroundColor}
                        strokeWidth='2'
                        stroke={defaultColor[0]}
                        d={`
                        M15 5 L ${width - 15} 5 Q ${width - 5} 5, ${width - 5} 15
                        L ${width - 5} ${height - 15} Q ${width - 5} ${height - 5}, ${width - 15} ${height - 5}
                        L 15, ${height - 5} Q 5 ${height - 5} 5 ${height - 15} L 5 15
                        Q 5 5 15 5
                    `}
                    />
                }

                <path
                    strokeWidth='2'
                    fill='transparent'
                    strokeLinecap='round'
                    // filter={`url(#${filterId})`}
                    stroke={defaultColor[1]}
                    d={`M 20 5 L 15 5 Q 5 5 5 15 L 5 20`}
                />

                <path
                    strokeWidth='2'
                    fill='transparent'
                    strokeLinecap='round'
                    // filter={`url(#${filterId})`}
                    stroke={defaultColor[1]}
                    d={`M ${width - 20} 5 L ${width - 15} 5 Q ${width - 5} 5 ${width - 5} 15 L ${width - 5} 20`}
                />

                <path
                    strokeWidth='2'
                    fill='transparent'
                    strokeLinecap='round'
                    // filter={`url(#${filterId})`}
                    stroke={defaultColor[1]}
                    d={`
                        M ${width - 20} ${height - 5} L ${width - 15} ${height - 5}
                        Q ${width - 5} ${height - 5} ${width - 5} ${height - 15}
                        L ${width - 5} ${height - 20}
                    `}
                />

                <path
                    strokeWidth='2'
                    fill='transparent'
                    strokeLinecap='round'
                    // filter={`url(#${filterId})`}
                    stroke={defaultColor[1]}
                    d={`
                        M 20 ${height - 5} L 15 ${height - 5}
                        Q 5 ${height - 5} 5 ${height - 15}
                        L 5 ${height - 20}
                    `}
                />
            </svg>

            <div className='border-container__content'>
                { props.children }
            </div>
        </div>
    )
})

export default BorderBox
