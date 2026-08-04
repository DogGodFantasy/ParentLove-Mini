const boyDefault = "/assets/images/avatars/boy-default.png";
const girlDefault = "/assets/images/avatars/girl-default.png";
const parentMother = "/assets/images/profile/mother.png";
const parentFather = "/assets/images/profile/father.png";
const profileDefault = "/assets/images/profile/profile-default.png";
const articleCovers = [
  "/assets/images/community/article-cover-1.png",
  "/assets/images/community/article-cover-2.png"
];

function getChildAvatarByGender(gender) {
  if (gender === "male" || gender === 1 || gender === "1") {
    return boyDefault;
  }

  if (gender === "female" || gender === 0 || gender === "0") {
    return girlDefault;
  }

  return profileDefault;
}

function getParentAvatarByGender(gender) {
  if (gender === "female" || gender === 0 || gender === "0") {
    return parentMother;
  }

  if (gender === "male" || gender === 1 || gender === "1") {
    return parentFather;
  }

  return profileDefault;
}

function getArticleCoverByIndex(index) {
  const safeIndex = Number.isInteger(index) ? index : 0;
  return articleCovers[((safeIndex % articleCovers.length) + articleCovers.length) % articleCovers.length];
}

module.exports = {
  boyDefault,
  girlDefault,
  parentMother,
  parentFather,
  profileDefault,
  articleCovers,
  getChildAvatarByGender,
  getParentAvatarByGender,
  getArticleCoverByIndex
};
