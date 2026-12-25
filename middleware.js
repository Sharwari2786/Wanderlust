module.exports.isLoggedIn = (req,res,next) => {
  if(!req.isAuthenticated()) {
    req.flash("error", "You must Login to create Listing");
    return res.redirect("/login");
  }
  next();
}