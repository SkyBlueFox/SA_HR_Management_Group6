
import './globals.css';
import TopBar from './components/TopBar';
export const metadata = { title: 'Evaluator', description: 'Blue top bar, white sidebar' };
import SessionWrapper from './components/SessionWrapper'

export default function RootLayout({ children }) {
  return (
    <html lang="th"><body>
      <SessionWrapper>
        <TopBar/>
        {children}
      </SessionWrapper>
    </body></html>
  );
}
