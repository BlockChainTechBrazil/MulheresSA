import Hero from '../components/Hero';
import ProblemSection from '../components/ProblemSection';
import ComparisonSection from '../components/ComparisonSection';
import EcosystemSection from '../components/EcosystemSection';
import TrustSection from '../components/TrustSection';
import HighlightSection from '../components/HighlightSection';
import ProjectsSection from '../components/ProjectsSection';
import FanTokenSection from '../components/FanTokenSection';
import JourneySection from '../components/JourneySection';
import TractionSection from '../components/TractionSection';
import TeamSection from '../components/TeamSection';
import CTASection from '../components/CTASection';
import PartnersSection from '../components/PartnersSection';

import Parceiro1 from "../assets/img/parceiros/parceiro1.png";
import Parceiro2 from "../assets/img/parceiros/parceiro2.png";
import Parceiro3 from "../assets/img/parceiros/parceiro3.png";
import Parceiro4 from "../assets/img/parceiros/parceiro4.png";
import Parceiro5 from "../assets/img/parceiros/parceiro5.png";
import BTB from "../assets/img/parceiros/btb.png";

const partnersData = [
  { name: "Parceiro 1", image: Parceiro1 },
  { name: "Parceiro 2", image: Parceiro2 },
  { name: "Parceiro 3", image: Parceiro3 },
  { name: "Parceiro 4", image: Parceiro4 },
  { name: "Parceiro 5", image: Parceiro5 },
  { name: "BTB", image: BTB },
];

export default function Home() {
  return (
    <>
      <Hero />
      <ProblemSection />
      <ComparisonSection />
      <EcosystemSection />
      <TrustSection />
      <HighlightSection
        image={'/mulher.png'}
        alt="Mulheres trabalhando em equipe"
        title="Empoderamento feminino no mercado de trabalho"
        text="Mulheres estão cada vez mais presentes em áreas estratégicas, liderando projetos inovadores e transformando o ambiente corporativo. O incentivo à diversidade e à inclusão é fundamental para o crescimento sustentável das empresas e da sociedade."
      />
      <ProjectsSection />
      <FanTokenSection />
      <JourneySection />
      <TractionSection />
      <TeamSection />
      <CTASection />
      <PartnersSection partners={partnersData}></PartnersSection>
    </>
  );
}
