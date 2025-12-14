import axios from 'axios';

/**
 * 工资数据响应接口
 */
export interface SalaryResponse {
  deptName?: string;
  name?: string;
  totalSalary?: string;
  [key: string]: any;
}

/**
 * 查询结果接口
 */
export interface QueryResult {
  success: boolean;
  data?: SalaryResponse;
  status?: number;
  error?: string;
}

/**
 * 查询工资数据
 * @param id - 工资发放记录ID
 * @param cookie - Cookie字符串
 * @returns 查询结果
 */
export async function querySalary(id: string, cookie: string): Promise<QueryResult> {
  try {
    const url = '/api/salary/sa/salaryGrant/selectById';
    
    const response = await axios.get<SalaryResponse>(url, {
      params: { 
        id,
        cookie // 通过查询参数传递 cookie，代理服务器会将其转换为请求头
      },
      timeout: 10000 // 10秒超时
    });

    if (response.status === 200) {
      return {
        success: true,
        data: response.data,
        status: response.status
      };
    } else {
      return {
        success: false,
        status: response.status
      };
    }
  } catch (error: any) {
    return {
      success: false,
      status: error.response?.status || 0,
      error: error.message
    };
  }
}

