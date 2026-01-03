import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import HomePage from '../features/home/HomePage';
import BrowsePage from '../features/browse/BrowsePage';
import WatchPage from '../features/watch/WatchPage';
import SearchPage from '../features/search/SearchPage';
import ConsumetTestPage from '../features/consumet-test/ConsumetTestPage';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="browse" element={<BrowsePage />} />
          <Route path="watch/:animeId/:episodeId?" element={<WatchPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="test/consumet" element={<ConsumetTestPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
