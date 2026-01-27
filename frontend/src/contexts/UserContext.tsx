import { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  nickname: string;
  phone: string;
  isPremium: boolean;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// 开发环境模拟用户数据
const MOCK_USER: User = {
  id: 'mock-user-001',
  nickname: '小明同学',
  phone: '13812345678',
  isPremium: true,
};

export function UserProvider({ children }: { children: ReactNode }) {
  // 开发环境默认使用模拟用户
  const [user, setUser] = useState<User | null>(MOCK_USER);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
