/**
 * 工资数据记录
 */
export interface SalaryRecord {
  key: string; // deptName-name-id
  deptName: string;
  name: string;
  id: string;
  totalSalary: string;
}

/**
 * 查询状态
 */
export type QueryStatus = 'idle' | 'running' | 'paused' | 'completed' | 'error';

/**
 * 查询配置
 */
export interface QueryConfig {
  startId: string;
  cookie: string;
  count: number;
  delay?: number; // 请求间隔（毫秒）
}

