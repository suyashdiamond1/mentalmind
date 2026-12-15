import { MLCProvider } from '@/contexts/MLCContext';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return <MLCProvider>{children}</MLCProvider>;
}
