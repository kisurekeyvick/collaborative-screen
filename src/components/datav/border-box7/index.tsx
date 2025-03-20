import { useMemo, useRef, forwardRef } from 'react';
import useAutoResize from '@/service/hook/autoResize'
import './index.scss';

type Props = { 
    backgroundColor?: string
    [key: string]: any
}

const defaultColor = ['rgb(32 134 153)', 'rgba(32,134,153, 0.5)', 'rgba(128,128,128,0.5)']

const BorderBoxSeven: React.FC<Props> = forwardRef((props, ref) => {
    const { width, height, domRef } = useAutoResize(ref)
    const { backgroundColor = 'transparent' } = props;

    const styles = {
        boxShadow: `inset 0 0 40px #053861`,
        border: `1px solid #0e64a7`,
        backgroundColor
    }

    return (
        <div 
            className='border-container' 
            style={styles}
            ref={domRef}
        >
            <svg className='dv-border-svg-container' width={width} height={height}>
                <polyline className='dv-bb7-line-width-2' stroke={defaultColor[0]} points={`0, 25 0, 0 25, 0`} />
                <polyline
                    className='dv-bb7-line-width-2'
                    stroke={defaultColor[0]}
                    points={`${width - 25}, 0 ${width}, 0 ${width}, 25`}
                />
                <polyline
                    className='dv-bb7-line-width-2'
                    stroke={defaultColor[0]}
                    points={`${width -
                        25}, ${height} ${width}, ${height} ${width}, ${height - 25}`}
                />
                <polyline
                    className='dv-bb7-line-width-2'
                    stroke={defaultColor[0]}
                    points={`0, ${height - 25} 0, ${height} 25, ${height}`}
                />
                <polyline className='dv-bb7-line-width-5' stroke={defaultColor[1]} points={`0, 10 0, 0 10, 0`} />
                <polyline
                    className='dv-bb7-line-width-5'
                    stroke={defaultColor[1]}
                    points={`${width - 10}, 0 ${width}, 0 ${width}, 10`}
                />
                <polyline
                    className='dv-bb7-line-width-5'
                    stroke={defaultColor[1]}
                    points={`${width -
                        10}, ${height} ${width}, ${height} ${width}, ${height - 10}`}
                />
                <polyline
                    className='dv-bb7-line-width-5'
                    stroke={defaultColor[1]}
                    points={`0, ${height - 10} 0, ${height} 10, ${height}`}
                />
            </svg>

            <div className='border-container__content'>
                { props.children }
            </div>
        </div>
    )
})

export default BorderBoxSeven
