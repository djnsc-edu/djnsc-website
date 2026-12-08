import MainVisual from '../sections/MainVisual'
import SeminarSection from '../sections/SeminarSection'
import AcademyIntroSection from '../components/home/AcademyIntroSection'
import NewsNoticeSection from '../components/home/NewsNoticeSection'
import { TrackInfographicSection } from '../components/home/HomeStory'
import EducationChange from '../components/home/EducationChange'
import EducationFieldSection from '../components/home/EducationFieldSection'
import LocationSection from '../components/home/LocationSection'
import './HomePage.css'
import '../components/home/HomeStory.css'

export default function HomePage() {
  return <div className="home-story">
    <div className="above-fold">
      <MainVisual />
      <NewsNoticeSection />
    </div>
    <EducationFieldSection />
    <EducationChange />
    <AcademyIntroSection />
    <TrackInfographicSection />
    <SeminarSection homeGuide />
    <LocationSection />
  </div>
}
