import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'proxy-cookie-middleware',
      configureServer(server) {
        // 在代理之前处理 cookie
        server.middlewares.use('/api', (req, res, next) => {
          try {
            // 从查询参数中获取 cookie
            const url = new URL(req.url, `http://${req.headers.host}`);
            const cookie = url.searchParams.get('cookie');
            
            if (cookie) {
              // 设置 Cookie 头
              req.headers.cookie = cookie;
              
              // 移除查询参数中的 cookie，避免传递给目标服务器
              const newSearchParams = new URLSearchParams();
              for (const [key, value] of url.searchParams.entries()) {
                if (key !== 'cookie') {
                  newSearchParams.append(key, value);
                }
              }
              const newQuery = newSearchParams.toString();
              req.url = url.pathname + (newQuery ? '?' + newQuery : '');
            }
          } catch (error) {
            console.error('代理中间件错误:', error);
          }
          
          next();
        });
      }
    }
  ],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://maxvision.eicp.net:8088',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})



