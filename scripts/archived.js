import {supabase} from '/scripts/supabase-config.js';

function renderTagsList (data, index) {
    const contaienr_list_tag = document.querySelector('.contaienr_list_tag');

    const tag = document.createElement('div');
    tag.className = 'list_Tag';
    tag.classList.add('list_Tag');

    tag.innerHTML = `
        <div class="tag_Select">
            <button></button>
            ${data}
        </div>

        <div>
            <span>${index}</span>
        </div>
    `
    contaienr_list_tag.appendChild(tag);
}

function filterWithCheckboxAndInput () {
    const list_Tag = document.querySelectorAll('.list_Tag');
    const tag_Select = document.querySelectorAll('.tag_Select');
    const btn_Select = document.querySelectorAll('.tag_Select button');
    const card = document.querySelectorAll('.card')
    const inputSearhBookmark = document.getElementById('inputSearhBookmark');

    let alcCategory = []
    let stateButton = false

    btn_Select.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            const savesNameCategory = tag_Select[index].textContent.trim()
            
            if(stateButton === false){
                btn.style.backgroundColor = 'rgb(2, 90, 2)'
                stateButton = true
            }else{
                btn.style.backgroundColor = 'transparent'
                stateButton = false
            }
            
            card.forEach((container) => {
            
                let validationCard = container.textContent.trim();
                let validationFilter = validationCard.includes(savesNameCategory)

                if(validationFilter){
                    container.classList.remove('filterCard')
                }else{
                    container.classList.add('filterCard')
                }

                if(stateButton === false){
                    container.classList.remove('filterCard')
                }
            })
        })
    })

    inputSearhBookmark.addEventListener('input', () => {
        const savesNameCategory = inputSearhBookmark.value

        card.forEach((container) => {
            
            let validationCard = container.textContent.trim();
            let validationFilter = validationCard.includes(savesNameCategory)

            if(validationFilter){
                container.classList.remove('filterCard')
            }else{
                container.classList.add('filterCard')
            }
        })
    })
}

function renderCards (data){
    const cards_Bookmarks = document.querySelector('.cards_Bookmarks');
    const card = document.createElement('div');
    card.className = 'card';
    card.id = `cardArchived_${data.id}`;
    card.classList.add('card');

    const badget = data.category && Array.isArray(data.category)
                   ?data.category.map(cat => `<div>${cat}</div>`).join('')
                   :`<div>General</div>` 

    card.innerHTML = `
    <header>
    <div class="card_title">
        <div>
            <img 
            src="https://img.logo.dev/${data.logo_url}?token=pk_CPch8BlaQn2AA0QQsBCNXg&size=128" 
            alt="Logo" 
            style="width: 28px; height: 28px;"
            >
        </div>

        <div>
            <span>${data.title}</span>
            ${data.url}
        </div>
    </div>

    <div>
       <a href="${data.url}" target="_blank">
            <button>
                <i class="ri-arrow-right-up-long-fill"></i>
            </button>
       </a>
    </div>
</header>

<div class="textInfoCard">
    ${data.description}
    
    <nav class="nav_Category">
        ${badget}
    </nav>
</div>

<div class="datesCard">
   <div>
    <button class="btn_DeleteBookmark" data-id="${data.id}">
        <i class="ri-delete-bin-5-line"></i>
    </button>
   </div>

   <button class="btn_Arcived" data-id="${data.id}">
        <i class="ri-pushpin-2-fill"></i>
   </button>
</div>
    `

    cards_Bookmarks.appendChild(card)
}

async function getCurrentData () {
    try {
        const {data: { user }} = await supabase.auth.getUser();

        const {data: bookmarks, error} = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_archived', true)
            
        if(error) return alert(`Error al traer los datos: ${error.message}`);
        
        bookmarks.forEach((data) => {
            if(data){
                renderCards (data)
            }
        })

        let alcCategory = [];

        let alcRepeat = {};

        bookmarks.forEach((category) => {
            category.category.forEach((cat) => {
                alcCategory.push(cat)
            })
        })

        alcCategory.forEach((repeat) => {
            alcRepeat[repeat] = (alcRepeat[repeat] || 0) + 1;
        })
        
        Object.entries(alcRepeat).forEach(([clave, valor]) => {
            renderTagsList(clave, valor)
        })

        filterWithCheckboxAndInput()
        desarchivedCardUrl ()

    } catch (error) {
        console.log(error)
    }
}

async function desArchivedCard (idCard) {
    try {
        const { error } = await supabase
            .from('bookmarks')
            .update({ is_archived: false})
            .eq('id', idCard);

            if(error) throw error;

            const cardCurrentID = document.getElementById(`cardArchived_${idCard}`);
            
            if(cardCurrentID){
                cardCurrentID.remove();
                console.log('Marcador archivado con exite!', idCard);
            }

            const contaienr_list_tag = document.querySelector('.contaienr_list_tag');
            const cards_Bookmarks = document.querySelector('.cards_Bookmarks');
            contaienr_list_tag.innerHTML = '';
            cards_Bookmarks.innerHTML = '';
            getCurrentData()

    } catch (error) {
        
    }
}

function desarchivedCardUrl () {
    const btn_Arcived = document.querySelectorAll('.btn_Arcived');

    btn_Arcived.forEach((btn, index) => {
        btn.addEventListener('click', async () => {
            const currentId = btn.dataset.id;

            await desArchivedCard (currentId)
            
        })
    })
}

document.addEventListener('DOMContentLoaded', async () => {
    const navbarLogoUser = document.getElementById('userNameView');
    navbarLogoUser.style.display = 'none';

    // 1. Verificar si el usuario tiene una sesión activa
    const { data: { user }, error } = await supabase.auth.getUser();

    // Si no está logueado o hay error, redirigir al login de inmediato
    if (error || !user) {
        window.location.href = '/pages/register-log.html';
        return;
     }
     
    if(user){
        const username = user.user_metadata?.username || 'User';

        const userNameDashboard = document.getElementById('userName-dashboard');
        const navbarButton_Register = document.querySelector('.navbarButton_Register');

        if (userNameDashboard) {
            userNameDashboard.textContent = username;
        }
        
        if (navbarLogoUser) {
            navbarLogoUser.style.display = 'block';
        }
        
        if (navbarButton_Register) {
            navbarButton_Register.style.display = 'none';
        }
    
        LogoutUser ()
    }

    function LogoutUser () {
        const userNameDashboard = document.getElementById('userName-dashboard');
        const optionMenuUser = document.querySelector('.option-menu-user');
        const btnCloseSession = document.querySelector('.btnCloseSession');
    
        if (!userNameDashboard || !optionMenuUser || !btnCloseSession) return;
    
        optionMenuUser.style.display = 'none'
        let changeOption = true
    
        userNameDashboard.addEventListener('click', () => {
            if(changeOption === true){
                optionMenuUser.style.display = 'block';
                changeOption = false
            }else{
                optionMenuUser.style.display = 'none';
                changeOption = true
            }
        })
    
        btnCloseSession.addEventListener('click', async () => {
            const { error } = await supabase.auth.signOut();
    
            if(error){
                console.log('Error al cerrar sesión:', error.message)
            }else{
                window.location.href = '/pages/log-in.html?';
            }
        })
    }

    LogoutUser ()
    getCurrentData ()
})