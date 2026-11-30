import { Navigate, Route, Routes } from 'react-router'
import { industries } from './config/industries'
import Home from './pages/Home'
import IndustryPlaceholder from './pages/IndustryPlaceholder'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/ai" replace />} />
      <Route path="/ai" element={<Home key="ai" />} />
      <Route path="/semiconductor" element={<Home key="semiconductor" variant="semiconductor" />} />
      {industries.filter((industry) => industry.status !== 'active').map((industry) => (
        <Route
          key={industry.id}
          path={`/${industry.id}`}
          element={<IndustryPlaceholder industry={industry} />}
        />
      ))}
      <Route path="*" element={<Navigate to="/ai" replace />} />
    </Routes>
  )
}
