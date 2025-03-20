import { useMemo, useRef, useState } from 'react';
import { uuid } from '@/utils/datav';
import './index.scss';

type Props = { 
    width: number
    height: number
    backgroundColor?: string
    dur?: number,
    reverse?: boolean
    [key: string]: any
}

const defaultColor = ['#235fa7', '#4fd2dd']

const AnimateBorderBox: React.FC<Props> = (props) => {
    const { width, height, backgroundColor = 'transparent', dur = 3, reverse = false } = props;

    const pathD = useMemo(() =>
    reverse
      ? `M 2.5, 2.5 L 2.5, ${height - 2.5} L ${width - 2.5}, ${height - 2.5} L ${width - 2.5}, 2.5 L 2.5, 2.5`
      : `M2.5, 2.5 L${width - 2.5}, 2.5 L${width - 2.5}, ${height - 2.5} L2.5, ${height - 2.5} L2.5, 2.5`
  , [width, height, reverse])

    const length = useMemo(() => (width + height - 5) * 2, [width, height])

    const [{ path, gradient, mask }] = useState(() => {
        const id = uuid()
    
        return {
          path: `border-box-8-path-${id}`,
          gradient: `border-box-8-gradient-${id}`,
          mask: `border-box-8-mask-${id}`
        }
    })

    return (
        <div className='border-container'>
            <svg className='dv-border-svg-container' width={width} height={height}>
                <defs>
                    <path id={path} d={pathD} fill='transparent' />
                    <radialGradient id={gradient} cx='50%' cy='50%' r='50%'>
                        <stop offset='0%' stopColor='#fff' stopOpacity='1' />
                        <stop offset='100%' stopColor='#fff' stopOpacity='0' />
                    </radialGradient>

                    <mask id={mask}>
                        <circle cx='0' cy='0' r='150' fill={`url(#${gradient})`}>
                        <animateMotion dur={`${dur}s`} path={pathD} rotate='auto' repeatCount='indefinite' />
                        </circle>
                    </mask>
                </defs>
                
                <polygon fill={backgroundColor} points={`5, 5 ${width - 5}, 5 ${width - 5} ${height - 5} 5, ${height - 5}`} />

                <use stroke={defaultColor[0]} strokeWidth='1' href={`#${path}`} />

                <use
                stroke={defaultColor[1]}
                strokeWidth='3'
                href={`#${path}`}
                mask={`url(#${mask})`}
                >
                <animate
                    attributeName='stroke-dasharray'
                    from={`0, ${length}`}
                    to={`${length}, 0`}
                    dur={`${dur}s`}
                    repeatCount='indefinite'
                />
                </use>
            </svg>

            <div className='border-container__content'>
                { props.children }
            </div>
        </div>
    )
}

export default AnimateBorderBox
