import { useState, useCallback, useRef } from 'react';
import { querySalary } from './services/api';
import { incrementIdNum, incrementDept, replaceDept } from './utils/idIncrement';
import { SalaryRecord, QueryStatus } from './types';
import './App.css';

function App() {
  const [startId, setStartId] = useState('64675F102C13FE130000D790');
  const [cookie, setCookie] = useState('MSESSIONID=66680ECB2C13FE081C23B5F0; clientlanguage=zh_CN; loginInfo=GjnZubIoKNfscRnP3uHSJv87j0hFbgMEn5Ly0reJWq7AoSUIk8/wNH4s0XdFuFEM; AUTH_TOKEN=666173842C13FE081C23B4D8');
  const [count, setCount] = useState(100);
  const [delay, setDelay] = useState(100); // 请求间隔（毫秒）
  
  const [status, setStatus] = useState<QueryStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<SalaryRecord[]>([]);
  const [currentId, setCurrentId] = useState('');
  const [error, setError] = useState('');
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const isPausedRef = useRef(false);

  // 批量查询函数
  const handleBatchQuery = useCallback(async () => {
    if (!startId || !cookie) {
      setError('请填写起始ID和Cookie');
      return;
    }

    setStatus('running');
    setProgress(0);
    setResults([]);
    setError('');
    isPausedRef.current = false;
    abortControllerRef.current = new AbortController();

    let currentId = startId;
    const resultMap = new Map<string, SalaryRecord>();

    try {
      for (let i = 0; i < count; i++) {
        // 检查是否暂停或取消
        if (abortControllerRef.current?.signal.aborted) {
          setStatus('idle');
          break;
        }

        while (isPausedRef.current) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }

        setCurrentId(currentId);
        setProgress(Math.round(((i + 1) / count) * 100));

        // 提取dept和num
        const dept = currentId.substring(4, 8);
        
        // 发送请求
        let response = await querySalary(currentId, cookie);
        
        // 如果请求失败，尝试递增dept并重试
        if (!response.success || response.status !== 200) {
          const newDept = incrementDept(dept);
          const newId = replaceDept(currentId, newDept);
          currentId = newId;
          response = await querySalary(currentId, cookie);
        }

        // 处理成功响应
        if (response.success && response.status === 200 && response.data) {
          const { deptName, name, totalSalary } = response.data;
          
          // 将totalSalary转换为字符串并检查是否为空
          const totalSalaryStr = totalSalary != null ? String(totalSalary).trim() : '';
          
          if (deptName && name && totalSalaryStr !== '') {
            const key = `${deptName}-${name}-${currentId}`;
            resultMap.set(key, {
              key,
              deptName,
              name,
              id: currentId,
              totalSalary: totalSalaryStr
            });
            
            // 更新结果列表
            setResults(Array.from(resultMap.values()));
          }
        }

        // ID最后3位+1
        currentId = incrementIdNum(currentId);

        // 请求间隔
        if (delay > 0 && i < count - 1) {
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }

      setStatus('completed');
    } catch (err: any) {
      setError(err.message || '查询过程中发生错误');
      setStatus('error');
    }
  }, [startId, cookie, count, delay]);

  // 暂停/继续
  const handlePause = useCallback(() => {
    if (status === 'running') {
      isPausedRef.current = true;
      setStatus('paused');
    } else if (status === 'paused') {
      isPausedRef.current = false;
      setStatus('running');
    }
  }, [status]);

  // 停止
  const handleStop = useCallback(() => {
    abortControllerRef.current?.abort();
    isPausedRef.current = false;
    setStatus('idle');
  }, []);

  // 导出JSON
  const handleExportJSON = useCallback(() => {
    const data: Record<string, string> = {};
    results.forEach(record => {
      data[record.key] = record.totalSalary;
    });
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salary-data-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [results]);

  // 导出CSV
  const handleExportCSV = useCallback(() => {
    const headers = ['部门名称', '姓名', 'ID', '总工资'];
    const rows = results.map(r => [r.deptName, r.name, r.id, r.totalSalary]);
    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salary-data-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [results]);

  return (
    <div className="app">
      <div className="container">
        <h1>工资数据批量查询系统</h1>
        
        <div className="config-section">
          <div className="form-group">
            <label>起始ID:</label>
            <input
              type="text"
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              disabled={status === 'running'}
              placeholder="64675F102C13FE130000D790"
            />
          </div>
          
          <div className="form-group">
            <label>Cookie:</label>
            <textarea
              value={cookie}
              onChange={(e) => setCookie(e.target.value)}
              disabled={status === 'running'}
              rows={3}
              placeholder="MSESSIONID=...; clientlanguage=zh_CN; loginInfo=...; AUTH_TOKEN=..."
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>查询次数:</label>
              <input
                type="number"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                disabled={status === 'running'}
                min={1}
                max={1000}
              />
            </div>
            
            <div className="form-group">
              <label>请求间隔(ms):</label>
              <input
                type="number"
                value={delay}
                onChange={(e) => setDelay(Number(e.target.value))}
                disabled={status === 'running'}
                min={0}
                max={5000}
              />
            </div>
          </div>
        </div>

        <div className="control-section">
          {status === 'idle' && (
            <button className="btn btn-primary" onClick={handleBatchQuery}>
              开始查询
            </button>
          )}
          
          {status === 'running' && (
            <>
              <button className="btn btn-warning" onClick={handlePause}>
                暂停
              </button>
              <button className="btn btn-danger" onClick={handleStop}>
                停止
              </button>
            </>
          )}
          
          {status === 'paused' && (
            <>
              <button className="btn btn-primary" onClick={handlePause}>
                继续
              </button>
              <button className="btn btn-danger" onClick={handleStop}>
                停止
              </button>
            </>
          )}
          
          {status === 'completed' && results.length > 0 && (
            <>
              <button className="btn btn-success" onClick={handleExportJSON}>
                导出JSON
              </button>
              <button className="btn btn-success" onClick={handleExportCSV}>
                导出CSV
              </button>
            </>
          )}
        </div>

        {status !== 'idle' && (
          <div className="progress-section">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="progress-info">
              <span>进度: {progress}%</span>
              {currentId && <span>当前ID: {currentId}</span>}
              <span>已查询: {results.length} 条</span>
            </div>
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {results.length > 0 && (
          <div className="results-section">
            <h2>查询结果 ({results.length} 条)</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>部门名称</th>
                    <th>姓名</th>
                    <th>ID</th>
                    <th>总工资</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((record) => (
                    <tr key={record.key}>
                      <td>{record.deptName}</td>
                      <td>{record.name}</td>
                      <td>{record.id}</td>
                      <td>{record.totalSalary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

