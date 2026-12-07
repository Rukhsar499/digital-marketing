import Cursor from "../app/component/home/Cursor";
import HorizontalStory from "../app/component/home/HorizontalStory";
import ScrollHero from "../app/component/home/ScrollHero";
import SmoothScroll from "../app/component/home/SmoothScroll";
import Journal from "../app/component/home/Journal";
import Impact from "../app/component/home/Impact";
import Team from "./component/home/Team";
import Tour from "./component/home/Tour";
import Clients from "./component/home/Clients";
import Portfolio from "./component/home/Portfolio";
import Footer from "./component/home/Footer";


export default function Home() {
  return (
    <SmoothScroll>
      <Cursor />
      <main className="bg-[#07050d]">
        <ScrollHero />
        <HorizontalStory />
         <Journal />
          <Impact />
          <Team />
          <Tour />
          <Clients />
          <Portfolio />
          <Footer />
        {/* next sections go here */}
      </main>
    </SmoothScroll>
  );
}
