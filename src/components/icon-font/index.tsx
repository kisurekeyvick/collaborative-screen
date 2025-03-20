import { createFromIconfontCN } from '@ant-design/icons';
import { omit } from 'lodash';
import { useMemo } from 'react';

/** 本地化iconfont的url */
const scriptUrls = new URL('../../../public/iconfont.js', import.meta.url).href; //`/src/assets/iconfont.js`;
console.log('scriptUrls', scriptUrls)
const LocalIconFont = createFromIconfontCN({
  scriptUrl: scriptUrls,
});

export type IconFontProps = {
  type: string;
  prefix?: string;
  color?: string;
  size?: number;
  scriptUrl?: string | string[];
};

export const IconFont = (props: IconFontProps) => {
  const { type, prefix = 'icon-', size } = props;

  const wrapStyleRef = useMemo(() => {
    if (!size) {
      return {} 
    }

    const fs = typeof size === 'string' ? parseFloat(String(size)) : size;
    return {
      fontSize: `${fs}px`
    };
  }, [size]);

  return type ? (
    <LocalIconFont
      {...omit(props, ['size'])}
      type={type.startsWith(prefix) ? type : `${prefix}${type}`}
      className={ props.type }
      style={wrapStyleRef}
    />
  ) : null;
};

export default IconFont;