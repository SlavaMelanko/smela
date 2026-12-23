import { Header } from './components/Header'
import { AfterMatch } from './sections/AfterMatch'
import { FinalCta } from './sections/FinalCta'
import { Hero } from './sections/Hero'
import { Hosting } from './sections/Hosting'
import { Playlist } from './sections/Playlist'
import { Problem } from './sections/Problem'
import { Solution } from './sections/Solution'
import { UseCases } from './sections/UseCases'

const App = () => (
  <>
    <Header />
    <main>
      <Hero />
      <Problem />
      <Solution />
      <Playlist />
      <Hosting />
      <AfterMatch />
      <UseCases />
      <FinalCta />
    </main>
  </>
)

export default App
