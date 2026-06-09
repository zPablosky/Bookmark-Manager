// 1. Importar el cliente de Supabase
import { supabase } from '/scripts/supabase-config.js';

// Ejecutar apenas cargue el DOM
// document.addEventListener('DOMContentLoaded', async () => {

//   // 🛡️ EL GUARDIÁN: Si el usuario ya está logueado, lo mandamos al Dashboard de una vez
//   // const { data: { user: sessionUser } } = await supabase.auth.getUser();
//   // if (sessionUser) {
//   //   window.location.replace = '/index.html';
//   //   return;
//   // }

//   // 2. Capturar los elementos del Formulario y del Modal Personalizado
//   const loginForm = document.getElementById('form-log-in');

//   function mostrarErrorPersonalizado (message) {
//     infoAlert.textContent = message
//     containerAlertMessage.style.display = 'block'
//   }

//   // 3. Escuchar el envío del formulario de Login
//   if (loginForm) {
//     loginForm.addEventListener('submit', async (e) => {
//       e.preventDefault();

//       // Capturar los valores que escribió el usuario
//       const email = document.getElementById('email-input').value.trim();
//       const password = document.getElementById('password-input').value.trim();
      
//       try {
//         // 4. Petición de autenticación a Supabase
//         const { data, error } = await supabase.auth.signInWithPassword({
//           email: email,
//           password: password
//         });

//         // 5. Manejo de Errores con tu modal propio
//         if (error) {
//           if (error.message === 'Invalid login credentials') {
//             mostrarErrorPersonalizado('El correo electrónico no está registrado o la contraseña es incorrecta. ¡Regístrate si eres nuevo!');
//             console.log(error)
//           } else {
//             mostrarErrorPersonalizado(`Error: ${error.message}`);
//           }
//           return; // Detiene la ejecución
//         }

//         // 6. ¡Éxito total! Redirección al Dashboard
//         if (data.user) {
//           // mostrarErrorPersonalizado('Welcome back! You have successfully logged in');
//           window.location.replace = '/index.html';
//         }

//       } catch (err) {
//         console.error('Error inesperado:', err);
//         mostrarErrorPersonalizado('Ocurrió un error inesperado. Inténtalo más tarde.');
//       }
//     });
//   }
// });

document.addEventListener('DOMContentLoaded', async () => {
  const containerAlertMessage = document.querySelector('.container-alert-message');
  const infoAlert = document.querySelector('.info-alert');
  containerAlertMessage.classList.add('display_Content_No_View');


  // 🛡️ EL GUARDIÁN CORREGIDO: Si ya hay sesión, va directo al Dashboard usando los paréntesis ()
  const { data: { user: sessionUser } } = await supabase.auth.getUser();
  if (sessionUser) {
    window.location.href = '/index.html';
    return;
  }

  function mostrarErrorPersonalizado (message) {
    infoAlert.textContent = message;
    containerAlertMessage.classList.remove('display_Content_No_View');
  }

  const btnViewPassword = document.querySelector('.btnViewPassword');
  const inputPassword = document.getElementById('password-input')

  if(btnViewPassword && inputPassword){
    viewPassword (btnViewPassword, inputPassword)
  }

  const loginForm = document.querySelector('.form-log-in');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('email-input').value.trim();
      const password = document.getElementById('password-input').value.trim();
      
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email,
          password: password
        });

        if (error) {
          if (error.message === 'Invalid login credentials') {
            mostrarErrorPersonalizado('El correo electrónico no está registrado o la contraseña es incorrecta. ¡Regístrate si eres nuevo!');
          } else {
            mostrarErrorPersonalizado(`Error: ${error.message}`);
          }
          return; 
        }

        // 6. ¡Éxito total! Redirección Directa e Inmune
        if (data.user) {
          const username = data.user.user_metadata?.username || 'User';
          mostrarErrorPersonalizado(`Welcome Back! ${username}`)
          
          setTimeout(() => {
            window.location.href = '/index.html';
          }, 1800);
          
          return
        }

      } catch (err) {
        mostrarErrorPersonalizado('Ocurrió un error inesperado. Inténtalo más tarde.');
      }
    });
  }

  function viewPassword (btnViewPassword, password) {
    if(btnViewPassword && password){
      btnViewPassword.addEventListener('click', () => {
        // const currentTypePassword = password.getAttribute('type');
  
        if(password.type === 'password'){
          password.type = 'text'
          btnViewPassword.innerHTML= '<i class="ri-eye-off-line" style="cursor: pointer;"></i>'
        }else{
          password.type = 'password';
          btnViewPassword.innerHTML = '<i class="ri-eye-line" style="cursor: pointer;"></i>'
        }
      })
    
    }
  }
});