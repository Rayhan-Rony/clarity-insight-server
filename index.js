const express = require("express");
const app = express();
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 3000;

// middleWare
app.use(cors());
app.use(express.json());

const uri =
  "mongodb+srv://clarityInsights:TV2eLItVW3215NeR@cluster0.2eivw68.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
    const insightsCollection = client
      .db("clarityInsights")
      .collection("allInsights");
    const commentsCollection = client
      .db("clarityInsights")
      .collection("comments");
    const likesCollection = client.db("clarityInsights").collection("likes");
    const categoriesCollection = client
      .db("clarityInsights")
      .collection("categories");

    // article api
    app.post("/insights", async (req, res) => {
      const insight = req.body;
      const parsedDate = new Date(insight.date);
      console.log(parsedDate);
      insight.date = parsedDate;

      const result = await insightsCollection.insertOne(insight);
      res.send(result);
    });
    app.get("/insights", async (req, res) => {
      const result = await insightsCollection
        .find()
        .sort({ date: -1 })
        .limit(6)
        .toArray();
      // console.log(result);
      res.send(result);
    });
    app.get("/allInsights", async (req, res) => {
      const result = await insightsCollection
        .find()

        .toArray();
      // console.log(result);
      res.send(result);
    });
    app.get("/insights/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await insightsCollection.findOne(query);
      res.send(result);
      // console.log(id);
    });

    // api for comments
    app.post("/comments", async (req, res) => {
      const comments = req.body;
      console.log(comments);
      const result = await commentsCollection.insertOne(comments);
      res.send(result);
    });
    app.get("/comments/:articleId", async (req, res) => {
      const articleId = req.params.articleId;
      console.log(articleId);
      const query = { postId: articleId };
      const result = await commentsCollection.find(query).toArray();
      res.send(result);
    });

    // api for likes
    app.post("/likes/:id", async (req, res) => {
      const id = req.params.id;

      const likes = req.body;

      const query = { postId: id };
      const existingLike = await likesCollection.findOne(query);

      if (existingLike) {
        const filter = { postId: id };
        const updatedDoc = {
          $set: { likesCount: likes.likesCount },
        };
        const result = await likesCollection.updateOne(filter, updatedDoc);
        res.send(result);
      } else {
        const result = await likesCollection.insertOne(likes);
        res.send(result);
      }
    });
    app.get("/likes/:articleId", async (req, res) => {
      const articleId = req.params.articleId;
      console.log(articleId);
      const query = { postId: articleId };
      //
      const result = await likesCollection.findOne(query);
      res.send(result);
    });
    app.get("/myArticles", async (req, res) => {
      const myEmail = req.query.email;
      console.log("hit");
      const query = {
        email: myEmail,
      };
      const result = await insightsCollection.find(query).toArray();
      res.send(result);
    });
    app.patch("/myArticles", async (req, res) => {
      const info = req.body;
      const filter = { _id: new ObjectId(req.body.id) };
      console.log(req.body);
      const updatedDoc = {
        $set: {
          content: req.body.content,
          thumbnail_image: req.body.photo,
          category_name: req.body.categoryName,
          title: req.body.title,
        },
      };
      const result = await insightsCollection.updateOne(filter, updatedDoc);
      res.send(result);
    });
    app.delete("/myArticles/:id", async (req, res) => {
      const id = req.params.id;
      console.log(id);
      const query = { _id: new ObjectId(id) };
      const result = await insightsCollection.deleteOne(query);
      res.send(result);
    });
    app.get("/categories", async (req, res) => {
      const result = await categoriesCollection.find().toArray();
      res.send(result);
    });
    app.get("/category/:name", async (req, res) => {
      console.log(req.params.name);
      const name = req.params.name;
      const query = {
        category_name: name,
      };
      const result = await insightsCollection.find(query).toArray();
      res.send(result);
    });

    // const result = await likesCollection.insertOne(likes);
    // res.send(result);
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("hello world");
});
app.listen(port, () => {
  console.log("Running");
});
