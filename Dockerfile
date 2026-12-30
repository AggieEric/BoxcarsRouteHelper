FROM nginx:alpine
WORKDIR /usr/share/nginx/html
COPY src/BoxcarsRouteHelper/index.html src/BoxcarsRouteHelper/UnitedStates.html src/BoxcarsRouteHelper/UnitedKingdom.html ./
COPY src/BoxcarsRouteHelper/Content ./Content
COPY src/BoxcarsRouteHelper/Scripts ./Scripts
COPY src/BoxcarsRouteHelper/css ./css
COPY src/BoxcarsRouteHelper/fonts ./fonts
COPY src/BoxcarsRouteHelper/js ./js
