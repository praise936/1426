import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Navbar from './pages/Nav/Navbar'

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './pages/home/Home'
import Login from './pages/Login/Login'
import Register from './pages/Register/Register'
import Programs from './pages/Programs/Programs'
import Events from './pages/Events/Event'
import CreateEvent from './pages/Admin/CreateEvent'
import EditEvent from './pages/Admin/EditEvent'


function App() {
 

  return (
    <Router>
      {/* <Navbar/> */}
      <Routes>
        <Route path='/' element={<Home/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route path='/register' element={<Register/>}/>
        <Route path='/programs' element={<Programs/>}/>
        <Route path='/events' element={<Events/>}/>
        <Route path='/admin/events/create' element={<CreateEvent/>}/>
        <Route path='/admin/events/edit/:id' element={<EditEvent/>}/>
      </Routes>
    </Router>
  )
}

export default App
