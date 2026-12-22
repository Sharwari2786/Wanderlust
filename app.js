const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { ListingSchema, ReviewSchema} = require("./schema.js");
const Review = require("./models/review.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
.then(() => {
  console.log("Connected to db");
})
.catch((err) => {
  console.log(err);
})

async function main() {
  await mongoose.connect(MONGO_URL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req,res) => {
  res.send("HI i am root");
});

const validateListing = (req, res, next) => {
  let {error} = ListingSchema.validate(req.body);
  if(error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
}

const validateReview = (req, res, next) => {
  let {error} = ReviewSchema.validate(req.body);
  if(error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
}

//Index Route
app.get("/listings", wrapAsync(async (req,res) => {
  const allListings = await Listing.find({});
  res.render("listings/index", {allListings});
}));

//new Route
app.get("/listings/new", (req, res) => {
  res.render("listings/new");
})

//Show Route
app.get("/listings/:id", wrapAsync(async (req,res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews");
  res.render("listings/show", { listing });
}));

//Create Route 
app.post("/listings", 
  validateListing,
  wrapAsync(async (req,res,next) => {
    const newlisting = new Listing(req.body.listing);
    await newlisting.save();
    res.redirect("listings/");
})
);

//Edit Route
app.get("/listings/:id/edit", wrapAsync(async (req,res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/edit", { listing });
}));
//Update Route
app.put("/listings/:id",
  validateListing,
  wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect(`/listings/${id}`);
}));

//Delete Route
app.delete("/listings/:id", wrapAsync(async (req,res) => {
  let { id } = req.params;
  let deletedlisting = await Listing.findByIdAndDelete(id);
  res.redirect("/listings");
}));

//Post Reviews Route
app.post("/listings/:id/reviews",validateReview, async(req,res) => {
  let listing = await Listing.findById(req.params.id);
  let newReview = new Review(req.body.review);

  listing.reviews.push(newReview);

  await newReview.save();
  await listing.save();

  res.redirect(`/listings/${listing._id}`);
})

// Delete review route
app.delete("/listings/:id/reviews/:reviewId", wrapAsync(async(req, res) => {
  let {id, reviewId} = req.params;
  await Listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
  await Review.findByIdAndDelete(reviewId);

  res.redirect(`/listings/${id}`);
}))

// app.get("/testListing", async (req,res) => {
//   let sampleListing = new Listing ({
//     title: "My new Villa",
//     description: "Near the beach",
//     price: 1200,
//     location: "Gao",
//     country: "India"
//   });

//   await sampleListing.save();
//   console.log("sample was saved");
//   res.send("Successful testing");
// });

app.all("/{*splat}", (req, res, next) => {
  next(new ExpressError(404, "Page not found"));
});

app.use((err, req, res, next) => {
  let{statusCode = 500, message = "Something went wrong"} = err;
  // res.status(statusCode).send(message);
  res.status(statusCode).render("err.ejs", {message});
});

app.listen(8080, () => {
  console.log("Server is listening to port 8080");
});