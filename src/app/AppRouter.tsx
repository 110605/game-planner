import { Routes, Route } from 'react-router-dom'
import { HomePage } from '../pages/Home/HomePage'
import CreateTournamentPage from '../features/tournament/pages/CreateTournamentPage'
import TournamentView from '../features/tournament/pages/TournamentView'
import BracketPage from '../features/tournament/pages/BracketPage'
import MatchCenterPage from '../features/tournament/pages/MatchCenterPage'
import LiveScorePage from '../features/tournament/pages/LiveScorePage'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/create-tournament" element={<CreateTournamentPage />} />
      <Route path="/tournament" element={<TournamentView />} />
      <Route path="/bracket" element={<BracketPage />} />
      <Route path="/match/:matchId" element={<MatchCenterPage />} />
      <Route path="/live-score/:matchId" element={<LiveScorePage />} />
    </Routes>
  )
}
