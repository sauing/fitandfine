# Form & Function

An interactive muscle explorer and exercise catalog. Select a region in the front, side, or back view to see exercises. Workouts are stored in the browser.

## Local preview

Run `python3 -m http.server 8000 --directory public` from this folder, then open http://localhost:8000.

## Deploy on Vercel

Push these files to a GitHub repository and import it as a new Vercel project. The included configuration serves the `public` directory. There is no build step or environment variable setup.

## Credits

The exercise catalog and linked demonstration photos are from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db). The front and rear anatomy paths are adapted from [MuscleMap](https://github.com/Jsplice/MuscleMap) under the MIT license included in `public/assets`.
