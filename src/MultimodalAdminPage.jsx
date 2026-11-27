import React, { useEffect, useRef } from 'react';
import source from '../多模态工具管理后台.html?raw';
import integration from './multimodal-integration.js?raw';

const pages = { 'mm-api': 'apicfg' };
const documentHtml = source.replace('</head>', `<style>
  #view-login,.sidebar,.topbar{display:none!important}
  #view-admin{display:flex!important}.main{margin-left:0;width:100%}
  .content{padding:0}.admin{min-height:0}body{background:#f5f5f5}
</style></head>`).replace('</body>', `<script>${integration}</script></body>`);

export default function MultimodalAdminPage({ view, onNavigate }) {
  const frame = useRef(null);
  const navigate = () => frame.current?.contentWindow?.go?.(pages[view] || 'apicfg');
  useEffect(() => { navigate(); }, [view]);
  return <iframe ref={frame} title="多模态工具管理" srcDoc={documentHtml}
    onLoad={() => {
      frame.current.contentWindow.onAdminNavigate = () => onNavigate('logs-task');
      navigate();
    }}
    style={{ display: view === 'mm-api' ? 'block' : 'none', width: '100%', height: 'calc(100vh - 112px)', border: 0 }}/ >;
}
