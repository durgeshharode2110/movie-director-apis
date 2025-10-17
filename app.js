const express = require('express');
const app = express()
const {open}=require('sqlite');
const path  = require('path')
const dbPath = path.join(__dirname,'moviesData.db');
const sqlite3 = require('sqlite3')
app.use(express.json())
let db=null;
const initializeDBandServer=async()=>{
   try{ 

   db=await  open({
        filename:dbPath,
        driver:sqlite3.Database
    });
    app.listen(5003,()=>{
    console.log(`Server running at http://localhost:5003/`)
    });
}
    catch(e){
        console.log(e)
        process.exit(1)
    }

}
initializeDBandServer();

function getMovieJSONObj(dbobj){
    return ({
        movieId:dbobj.movie_id,
        directorId:dbobj.director_id,
        movieName:dbobj.movie_name,
        leadActor:dbobj.lead_actor

    })
}
function getDirectorJSONObj(dbObj){
    return ({
        directorId : dbObj.director_id,
        directorName : dbObj.director_name
    })
}

// get movies details
app.get('/movies/',async(request,response)=>{
    const getMoviesSqlQuery = `SELECT *
                               FROM movie;`;
   let movieArray= await db.all(getMoviesSqlQuery)  ;
   movieArray = movieArray.map(eachObj=>({movieName:getMovieJSONObj(eachObj).movieName}))
   response.send(movieArray)                         
})

// Add NEW Movie 
app.post('/movies/',async(request,response)=>{
       
    const {directorId,movieName,leadActor} = request.body;
    const addMovieQuery = `
                            INSERT INTO MOVIE (director_id,movie_name,  lead_actor )    
                            VALUES 
                                   ('${directorId}', '${movieName}', '${leadActor}' )    ;  `
                                    ;
   await db.run(addMovieQuery) ;
   response.send('Movie Successfully Added');

})

// get Movie with movieId 

app.get('/movies/:movieId/',async(request,response)=>{
    let{movieId}=request.params;
    let getMovieQuery = `SELECT * FROM movie WHERE movie_id like ${movieId}`;
   let movieDetails = await db.get(getMovieQuery);
   response.send(getMovieJSONObj(movieDetails));

})

// Update Movie Details 

app.put('/movies/:movieId/',async(request,response)=>{
    let {movieId}=request.params;
    let {directorId,movieName,leadActor}=request.body;
    
    updateMovieQuery = `UPDATE movie 
                         SET 
                            director_id = '${directorId}',
                            movie_name = '${movieName}',
                            lead_actor = '${leadActor}'

                        WHERE movie_id = '${movieId}';`;
    await db.run(updateMovieQuery);
    response.send('Movie Details Updated');                        
                            
})
// DELETE movie 

app.delete('/movies/:movieId/',async(request,response)=>{
   let {movieId} = request.params;
   let deleteMovieQuery = `DELETE FROM movie WHERE  movie_id = '${movieId}';`;
   await db.run(deleteMovieQuery)
   response.send(`Movie Removed`)
})
// get Diresctors details  

app.get("/directors/",async(request,response)=>{
       const getDirectorsQuery = `SELECT * FROM director;`;
      let directorsArray= await db.all(getDirectorsQuery);
      directorsArray=directorsArray.map(eachDirector=>getDirectorJSONObj(eachDirector) );
      response.send(directorsArray);

})

// get movie details from dirsectorId 
app.get('/directors/:directorId/movies/',async(request,response)=>{
    let {directorId} = request.params;
    const getMoviesSqlQuery = `SELECT *
                               FROM movie
                               WHERE director_id like ${directorId};`;
   let movieArray= await db.all(getMoviesSqlQuery)  ;
    movieArray = movieArray.map(eachObj=>({movieName:getMovieJSONObj(eachObj).movieName}))
   response.send(movieArray) 
});
module.exports = app;
