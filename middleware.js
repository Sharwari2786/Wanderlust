const Listing = require("./models/listing");
const Review = require("./models/review.js");
const { ListingSchema, ReviewSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");

// middleware for login
module.exports.isLoggedIn = (req,res,next) => {
  if(!req.isAuthenticated()) {
    //redirecting url save
    req.session.redirectUrl = req.originalUrl;
    req.flash("error", "You must Login to create Listing");
    return res.redirect("/login");
  }
  next();
};

//middleware for rediecting to same page started from
module.exports.saveRedirectUrl = (req,res,next) => {
  if(req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

// middleware for checking the owner 
module.exports.isOwner = async(req,res,next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if(!listing.owner.equals(res.locals.currUser._id)) {
    req.flash("error", "You don't have permission to edit");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

// middleware for validating listing
module.exports.validateListing = (req, res, next) => {
  let {error} = ListingSchema.validate(req.body);
  if(error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

// middleware for validating reviews
module.exports.validateReview = (req, res, next) => {
  let {error} = ReviewSchema.validate(req.body);
  if(error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

module.exports.isReviewAuthor = async(req,res,next) => {
  let { id, reviewId } = req.params;
  let review = await Review.findById(reviewId);
  if(!review.author.equals(res.locals.currUser._id)) {
    req.flash("error", "You don't have permission to delete this review");
    return res.redirect(`/listings/${id}`);
  }
  next();
};