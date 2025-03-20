import styles from './index.scss';
import classNames from 'classnames';

interface IBorderBoxTitleProps {
    classname?: string
    [key: string]: any
}

const BorderBoxTitle = (props: IBorderBoxTitleProps) => {
    return (
        <div className={classNames(styles.container, props.classname)}>
            <div className={styles.content}>
                { props.children }
            </div>
        </div>
    )
}

export default BorderBoxTitle
