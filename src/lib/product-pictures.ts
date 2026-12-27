/** The picture that stands for each main project, wherever it appears. */
export const productPictures = {
  skillsproof: {
    src: "/products/skillsbar/focus-navigator-20261020.webp",
    alt: "The SkillsProof app with sample data: two checks passed and Security needs attention",
    width: 460,
    height: 586,
    isCutout: false
  },
  "skills-sdk": {
    src: "/products/skills-sdk-parcel.webp",
    alt: "A sealed parcel labelled Skills SDK by brAInwav",
    width: 960,
    height: 672,
    isCutout: true
  },
  "brand-guide": {
    src: "/products/brand-guide.webp",
    alt: "A puzzle cube from the brand guide, with Jamie’s portrait across its sides",
    width: 960,
    height: 908,
    isCutout: true
  }
} as const;
