import { useMemo, useRef, forwardRef } from 'react';
import { fade } from '@jiaminghi/color'
import useAutoResize from '@/service/hook/autoResize' 
import './index.scss';

type Props = { 
    backgroundColor?: string
    [key: string]: any
}

const defaultColor = ['#1a98fc', '#2cf7fe']

const DecorationBorderBox: React.FC<Props> = forwardRef((props, ref) => {
    const { width, height, domRef } = useAutoResize(ref)
    const { backgroundColor = 'transparent' } = props;

    return (
        <div className='decorationBorder-container' ref={domRef}>
            <svg className='dv-border-svg-container' width={width} height={height}>
                <polygon
                    fill={fade(defaultColor[1], 10)}
                    stroke={defaultColor[1]}
                    points={`20 10, 25 4, 55 4 60 10`}
                />

                <polygon
                    fill={fade(defaultColor[1], 10)}
                    stroke={defaultColor[1]}
                    points={`20 ${height - 10}, 25 ${height - 4}, 55 ${height - 4} 60 ${height - 10}`}
                />

                <polygon
                    fill={fade(defaultColor[1], 10)}
                    stroke={defaultColor[1]}
                    points={`${width - 20} 10, ${width - 25} 4, ${width - 55} 4 ${width - 60} 10`}
                />

                <polygon
                    fill={fade(defaultColor[1], 10)}
                    stroke={defaultColor[1]}
                    points={`${width - 20} ${height - 10}, ${width - 25} ${height - 4}, ${width - 55} ${height - 4} ${width - 60} ${height - 10}`}
                />

                <polygon
                    fill={fade(defaultColor[0], 20)}
                    stroke={defaultColor[0]}
                    points={`
                        20 10, 5 ${height / 2} 20 ${height - 10}
                        ${width - 20} ${height - 10} ${width - 5} ${height / 2} ${width - 20} 10
                    `}
                />

                <polyline
                    fill='transparent'
                    stroke={fade(defaultColor[0], 70)}
                    points={`25 18, 15 ${height / 2} 25 ${height - 18}`}
                />

                <polyline
                    fill='transparent'
                    stroke={fade(defaultColor[0], 70)}
                    points={`${width - 25} 18, ${width - 15} ${height / 2} ${width - 25} ${height - 18}`}
                />
            </svg>

            <div className='decorationBorder-container__content'>
                { props.children }
            </div>
        </div>
    )
})

export default DecorationBorderBox
