import { Link, Route, Routes } from 'react-router-dom';
import { Footer, Navbar, ScrollToTop } from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import PostPage from './pages/PostPage.jsx';
import Submit from './pages/Submit.jsx';
import Messages from './pages/Messages.jsx';
import Profile from './pages/Profile.jsx';
import Login from './pages/Login.jsx';
import Guidelines from './pages/Guidelines.jsx';

export default function App() {
  return (
    <div className="app">
      <ScrollToTop />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/p/:id" element={<PostPage />} />
          <Route path="/submit" element={<Submit />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/messages/:id" element={<Messages />} />
          <Route path="/u/:username" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/guidelines" element={<Guidelines />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <section className="container page narrow center">
      <p className="eyebrow">Wrong turn</p>
      <h1>This road doesn’t exist.</h1>
      <p className="muted">The page you were looking for isn’t here.</p>
      <Link to="/" className="btn">Back to the feed</Link>
    </section>
  );
}
