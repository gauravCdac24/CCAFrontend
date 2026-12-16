import ApplicationReview from "../../../../service/NewLicenseService/ApplicationReview";
import { getFullNames, plainUserName } from "../../../global/util/userName";

/** Reviews, oldest first, with the reviewers' names. */
export const nameReviewers = async (reviews) => {
  const reviewers = reviews.map((review) =>
    plainUserName(review.reviewerUserName || review.createdBy)
  );
  const fullNames = await getFullNames(reviewers);
  return reviews
    .map((review, index) => ({
      ...review,
      reviewerName: fullNames[reviewers[index]] || reviewers[index],
    }))
    .sort(
      (a, b) =>
        new Date(a.created || a.reviewDate || 0) -
        new Date(b.created || b.reviewDate || 0)
    );
};

/** Scrutiny reviews of the latest application, oldest first, with the reviewers' names. */
export const loadReviewRemarks = async (userName) => {
  const failures = [];
  const read = (request, fallback) =>
    request.catch((error) => {
      if (error?.response?.status !== 404) failures.push(error);
      return { data: fallback };
    });

  const [reviewRes, reviewDetailRes] = await Promise.all([
    read(ApplicationReview.getApplicationForm6ByUsername(userName), null),
    read(ApplicationReview.getAllApplicationReviewByUserNames(userName), []),
  ]);

  const reviewApplications = Array.isArray(
    reviewRes?.data?.reviewApplications
  )
    ? reviewRes.data.reviewApplications
    : [];

  const reviewDetails = Array.isArray(reviewDetailRes?.data)
    ? reviewDetailRes.data
    : [];

  const detailById = reviewDetails.reduce((acc, item) => {
    if (item?.reviewId != null) {
      acc[String(item.reviewId)] = item;
    }
    return acc;
  }, {});

  const mergedReviews = reviewApplications.map((review) => {
    const detail = detailById[String(review?.reviewId)] || {};
    return {
      ...detail,
      ...review,
      reviewerUserName:
        review?.reviewerUserName ||
        detail?.reviewerUserName ||
        review?.createdBy ||
        detail?.createdBy ||
        "",
    };
  });

  const finalReviews =
    mergedReviews.length > 0
      ? mergedReviews
      : reviewDetails.map((item) => ({
          ...item,
          reviewerUserName:
            item?.reviewerUserName || item?.createdBy || "",
        }));

  return { failed: failures.length > 0, reviews: await nameReviewers(finalReviews) };
};
