import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, Button, Typography } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { lazy, Suspense } from 'react';
import { UserProvider } from './contexts/UserContext';

const { Title, Text } = Typography;

// 简单首页
function HomePage() {
  return (
    <div style={{ padding: 40, textAlign: 'center' }}>
      <Title>小学奥数课程</Title>
      <Text>三年级专属 · 60节精品课程 · 系统学习奥数知识</Text>
      <div style={{ marginTop: 20 }}>
        <Button type="primary" onClick={() => window.location.href = '/courses'}>
          进入课程大纲
        </Button>
      </div>
    </div>
  );
}

// 延迟加载页面
const CoursesPage = lazy(() => import('./pages/CoursesPage'));
const SessionPage = lazy(() => import('./pages/SessionPage'));
const PracticePage = lazy(() => import('./pages/PracticePage'));

// 管理后台页面
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const CoursesManagePage = lazy(() => import('./pages/admin/CoursesManagePage'));
const QuestionsManagePage = lazy(() => import('./pages/admin/QuestionsManagePage'));
const VideosManagePage = lazy(() => import('./pages/admin/VideosManagePage'));
const UsersManagePage = lazy(() => import('./pages/admin/UsersManagePage'));

function Loading() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <Text>加载中...</Text>
    </div>
  );
}

function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#6366F1',
        },
      }}
    >
      <UserProvider>
        <BrowserRouter>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/session/:id" element={<SessionPage />} />
              <Route path="/practice/:sessionId" element={<PracticePage />} />
              {/* 管理后台 */}
              <Route path="/govern" element={<AdminLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="courses" element={<CoursesManagePage />} />
                <Route path="questions" element={<QuestionsManagePage />} />
                <Route path="videos" element={<VideosManagePage />} />
                <Route path="users" element={<UsersManagePage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </UserProvider>
    </ConfigProvider>
  );
}

export default App;
