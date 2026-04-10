import { Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { Layout } from "./components/Layout";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import DashboardPage from "./pages/Dashboard";
import IncomePage from "./pages/Income";
import InvestmentsPage from "./pages/Investments";
import HustlesPage from "./pages/Hustles";
import SocialPage from "./pages/Social";
import ContentPage from "./pages/Content";
import GoalsPage from "./pages/Goals";
import CalendarPage from "./pages/CalendarPage";
import ReportsPage from "./pages/Reports";
import AvaPage from "./pages/Ava";
import SettingsPage from "./pages/SettingsPage";

function App() {
  return (
    <Provider>
      <Layout>
        <Switch>
          <Route path="/" component={DashboardPage} />
          <Route path="/income" component={IncomePage} />
          <Route path="/investments" component={InvestmentsPage} />
          <Route path="/hustles" component={HustlesPage} />
          <Route path="/social" component={SocialPage} />
          <Route path="/content" component={ContentPage} />
          <Route path="/goals" component={GoalsPage} />
          <Route path="/calendar" component={CalendarPage} />
          <Route path="/reports" component={ReportsPage} />
          <Route path="/ava" component={AvaPage} />
          <Route path="/settings" component={SettingsPage} />
        </Switch>
      </Layout>
      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
