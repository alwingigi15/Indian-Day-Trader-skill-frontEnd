import { Link } from 'react-router-dom'
import { Panel } from '../components/ui.jsx'

export default function NotFound() {
  return (
    <Panel title="Page not found">
      <p className="muted">There is nothing here.</p>
      <Link className="btn btn-primary" to="/">Back to the dashboard</Link>
    </Panel>
  )
}
