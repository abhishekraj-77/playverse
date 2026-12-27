import Doll from "./Doll";

function DollStage({ background, ...dollProps }) {
  // The curtains are drawn on top of whichever scene is chosen
  const curtains = "linear-gradient(90deg, #9d174d, #db2777 8%, transparent 15% 85%, #db2777 92%, #9d174d)";

  return (
    <section
      className="doll-stage"
      aria-label="Doll preview"
      style={{ background: `${curtains}, ${background}` }}
    >
      <Doll {...dollProps} />
    </section>
  );
}

export default DollStage;