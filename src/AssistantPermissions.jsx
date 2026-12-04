import React from 'react';
import { Checkbox, Col, Row, Space, Typography } from 'antd';
import { setEndpointAccess, setEndpointMenus } from './assistantPermissionRules.js';

const { Text } = Typography;

export default function AssistantPermissions({ value = [], onChange, permissions }) {
  return <Space orientation="vertical" size={20} style={{ width: '100%' }}>
    <Text type="secondary">分别控制两端访问权限；开启时默认勾选该端全部菜单，可继续调整。关闭会清除该端菜单权限，不影响另一端。</Text>
    {permissions.filter(p => p.endpointAccess).map(endpoint => {
      const menus = permissions.filter(p => p.group === endpoint.group && !p.endpointAccess);
      const enabled = value.includes(endpoint.value);
      return <div key={endpoint.value}>
        <Checkbox checked={enabled} onChange={e => onChange(setEndpointAccess(value, permissions, endpoint.value, e.target.checked))}>
          <Text strong>允许访问{endpoint.label}</Text>
        </Checkbox>
        <div style={{ padding: '12px 0 0 24px' }}>
          <Checkbox.Group value={menus.filter(p => value.includes(p.value)).map(p => p.value)} disabled={!enabled}
            onChange={selected => onChange(setEndpointMenus(value, permissions, endpoint.value, selected))}>
            <Row gutter={[12, 12]}>{menus.map(p => <Col span={12} key={p.value}>
              <div className="admin-menu-permission-item"><Checkbox value={p.value}>{p.label}</Checkbox><Text type="secondary">{p.description}</Text></div>
            </Col>)}</Row>
          </Checkbox.Group>
        </div>
      </div>;
    })}
  </Space>;
}
