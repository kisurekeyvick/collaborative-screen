import { Outlet } from 'umi';
import { ConfigProvider } from 'antd';
import { observer } from 'mobx-react-lite';
import styles from './index.scss';

const Layout: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        token: { 
          colorPrimary: '#19a0de',
          borderRadius: 2
        }
      }}
    >
      <div className={styles.navs}>
        <Outlet />
      </div>
    </ConfigProvider>
  );
}

export default observer(Layout)