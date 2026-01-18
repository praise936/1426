// src/services/apij.js  ie this is for making requests to endpoints such as login and register

import axios from "axios";

const apij = axios.create({
    baseURL: "http://localhost:8000/api/",

});
export default apij;