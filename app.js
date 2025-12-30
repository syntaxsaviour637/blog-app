const express = require("express");
const bodyParser = require("body-parser");
const ejs = require("ejs");
const mongoose = require('mongoose');
const _ = require('lodash')
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 3000;


app.set("view engine", "ejs");

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Atlas connected"))
  .catch(err => console.log(err));
  
  const blogSchema = mongoose.Schema({
  title:String,
  content:String
})
const Blog = mongoose.model('Blog',blogSchema)


app.get('/', async (req, res) => {
  try {
    const posts = await Blog.find({});
    res.render('home', { posts });
  } catch (error) {
    console.error(error);
    res.status(500).send("Failed to load posts");
  }
});


app.get('/about',(req,res)=>{
  res.render('about')
})
app.get('/contact',(req,res)=>{
  res.render('contact')
})

app.get('/compose',(req,res)=>{
  res.render('compose')
})

app.post('/compose', async (req, res) => {
  try {
    const { postTitle, postBody } = req.body;

    if (!postTitle || !postBody) {
      return res.status(400).send("Title and content are required");
    }

    if (postTitle.trim().length < 3) {
      return res.status(400).send("Title must be at least 3 characters long");
    }

    if (postBody.trim().length < 10) {
      return res.status(400).send("Post content must be at least 10 characters long");
    }

    const post = new Blog({
      title: _.capitalize(postTitle.trim()),
      content: postBody.trim()
    });

    await post.save();

    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).send("Failed to create post");
  }
});



app.get('/posts/:topic', async (req, res) => {
  try {
    const requestedTitle = _.capitalize(req.params.topic);

    const foundPost = await Blog.findOne({ title: requestedTitle });

    if (!foundPost) {
      return res.status(404).render('post', {
        post: { title: 'No Such Blog Found', content: '' }
      });
    }

    res.render('post', { post: foundPost });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error loading post");
  }
});


app.listen(PORT, function () {
  console.log(`Server started on port ${PORT}.`);
});
