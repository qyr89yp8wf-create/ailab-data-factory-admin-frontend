import React, { useEffect, useState } from 'react';
import { Table } from 'antd';

export default function AdminTable({ dataSource = [], pagination, resetKey, ...props }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  useEffect(() => { setPage(1); }, [resetKey]);
  const current = Math.min(page, Math.max(1, Math.ceil(dataSource.length / pageSize)));
  return <Table {...props} dataSource={dataSource} size="middle" locale={{ emptyText: '暂无数据' }}
    pagination={pagination === false ? false : { current, pageSize, showSizeChanger: true, pageSizeOptions: [10, 20, 50], showTotal: total => `共 ${total} 条`,
      onChange: (next, size) => { setPage(size !== pageSize ? 1 : next); setPageSize(size); } }}/ >;
}
