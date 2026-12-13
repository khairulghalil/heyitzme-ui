import moment from "moment";

export const proRatePrice = (subsData, currentPlan, startedAt, validUntil) => {
  const yearSubcribed = moment(validUntil).diff(moment(startedAt), "years");
  const currentPrice =
    Number(subsData.find((sub) => sub.type === currentPlan)?.price) *
    yearSubcribed;

  subsData.map((subsRaw) => {
    const newPrice = Number(subsRaw.price * yearSubcribed);
    const totalDays = moment(validUntil).diff(moment(startedAt), "days");
    const remainingDays = Math.max(
      0,
      moment(validUntil).startOf("day").diff(moment().startOf("day"), "days"),
    );

    const priceDifference = newPrice - currentPrice;

    const upgradeFee =
      ((priceDifference * remainingDays) / totalDays).toFixed(2).slice(0, -1) +
      "0";

    subsRaw.remainingDays = remainingDays;
    subsRaw.upgradePrice = upgradeFee;
    subsRaw.upgradePeriod = `${moment(validUntil).format("DD MMM YYYY")}`;
  });

  return subsData;
};
