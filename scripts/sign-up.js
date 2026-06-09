const signUpForm = document.getElementById('sign-up-form');
const containerAlertMessage = document.querySelector('.container-alert-message');
containerAlertMessage.style.display = 'none'

import { supabase } from '/scripts/supabase-config.js';

if(signUpForm){
    signUpForm.addEventListener('submit', async(e) => {
        e.preventDefault();

        const usernameForm = document.getElementById('username-input').value;
        const emailForm = document.getElementById('email-input').value;
        const passwordForm = document.getElementById('password-input').value;

        try {
            const { data, error } = await supabase.auth.signUp({
                email: emailForm,
                password: passwordForm,
                options: {
                    // Guardamos el nombre de usuario dentro de los metadatos de autenticación
                    data: {
                      username: usernameForm
                    }
                  }
            })

            if(error){
                alert(`Error al registrarse: ${error.message}`);
                return;
            }


            if(data.user){
                containerAlertMessage.style.display = 'block'
                // Redireccionar al dashboard o login
                
                setTimeout(() => {
                    window.location.href = '/index.html'; 
                }, 1800);
            }

        } catch (error) {
            console.log('Error Inesperado', error)
        }
    })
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

viewPassword (document.querySelector('.btnViewPassword') ,document.getElementById('password-input'))