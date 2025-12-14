# 工资数据批量查询系统

基于React的工资数据批量查询工具，可以快速批量查询工资发放数据。

## 快速开始

### 安装依赖

```bash
npm install
# 或
pnpm install
```

### 启动开发服务器

```bash
npm run dev
```

浏览器会自动打开 `http://localhost:3000`

### 构建生产版本

```bash
npm run build
```

## 使用说明

1. **输入起始ID**: 输入要查询的起始工资发放记录ID（24位字符串）
2. **输入Cookie**: 粘贴完整的Cookie字符串（包含MSESSIONID、loginInfo、AUTH_TOKEN等）
3. **设置查询次数**: 设置要查询的记录数量（默认100次）
4. **开始查询**: 点击"开始查询"按钮开始批量查询
5. **查看结果**: 查询过程中可以实时查看结果，查询完成后可以导出为JSON或CSV格式

## 功能特性

- ✅ 批量查询工资数据
- ✅ 实时显示查询进度
- ✅ 自动处理ID递增逻辑
- ✅ 失败自动重试（dept递增）
- ✅ 结果实时展示
- ✅ 支持导出JSON和CSV格式
- ✅ 现代化UI界面

## 技术栈

- React 18 + TypeScript
- Vite
- Axios
- 现代CSS（渐变、动画效果）

## 注意事项

1. Cookie需要定期更新，避免过期
2. 请求频率已自动控制（每次请求间隔100ms）
3. 建议在查询前确认Cookie有效性
4. 大量查询时请注意服务器负载

## 项目结构

```
salary-saver/
├── src/
│   ├── App.tsx          # 主组件
│   ├── App.css          # 样式文件
│   ├── main.tsx         # 入口文件
│   ├── types/
│   │   └── index.ts     # TypeScript类型定义
│   ├── services/
│   │   └── api.ts       # API请求服务
│   └── utils/
│       └── idIncrement.ts  # ID递增工具函数
├── index.html
├── package.json
├── tsconfig.json        # TypeScript配置
├── vite.config.js
└── README.md
```



