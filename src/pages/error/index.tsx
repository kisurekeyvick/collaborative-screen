import React from 'react';
import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';
import styles from './index.scss';

const NotFoundPage: React.FC<{}> = () => {
  const navigate = useNavigate();
  
  return (
    <div className={styles.container}>
         <Result
          status="404"
          title="您访问的页面不存在"
          className={styles.resultStyle}
          extra={
            <Button type="primary" onClick={() => {
              history.go(-1);
            }}>
                返回上一页
            </Button>
          }
        ></Result>
    </div>
  );
};

export default NotFoundPage;
