import {supabase} from '/scripts/supabase-config.js';

function activeModalCreateLink () {
    const containerModalAgreeCard = document.querySelector('.containerModalAgreeCard');
    const openModalCreateLink = document.querySelector('.openModalCreateLink');
    const btnTwoOpenModalCreateBookmark = document.querySelector('.btnTwoOpenModalCreateBookmark');
    const closeModalAddLink = document.querySelector('.closeModalAddLink');

    openModalCreateLink.addEventListener('click', () => {
        containerModalAgreeCard.style.display = 'flex'
    })

    btnTwoOpenModalCreateBookmark.addEventListener('click', () => {
        containerModalAgreeCard.style.display = 'flex'
    })

    closeModalAddLink.addEventListener('click', () => {
        containerModalAgreeCard.style.display = 'none'
    })
}

function optionInputCategory () {
    const inputAddNameCategorie = document.getElementById('inputAddNameCategorie');
    const btnAddCategoryInfo = document.querySelector('.btnAddCategoryInfo');

    inputAddNameCategorie.addEventListener('keydown', (e) => {
        if(inputAddNameCategorie.value.trim() === ''){
            btnAddCategoryInfo.style.display = 'none' 
        }else{
            btnAddCategoryInfo.style.display = 'block' 
        }
    })
}

function resetInputsValue () {
    const url = document.getElementById('input-url');
    const title = document.getElementById('input-title');
    const description = document.getElementById('input-description');
    const inputAddNameCategorie = document.getElementById('inputAddNameCategorie');

    url.value = '';
    title.value = '';
    description.value = '';
    inputAddNameCategorie.value = '';
}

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

async function agreeCategoriesOfLink () {
    const inputAddNameCategorie = document.getElementById('inputAddNameCategorie');
    const addCategoriesLink = document.querySelector('.addCategoriesLink');

    const catoryName = document.createElement('article')
    catoryName.className = 'nameCateory'
    catoryName.textContent = inputAddNameCategorie.value.trim()
    
    addCategoriesLink.appendChild(catoryName)
           
    inputAddNameCategorie.value = ''

}

async function getDataLinks () {
    const url = document.getElementById('input-url').value.trim();
    const title = document.getElementById('input-title').value.trim();
    const description = document.getElementById('input-description').value.trim();
    const cards_Bookmarks = document.querySelector('.cards_Bookmarks');
    const contaienr_list_tag = document.querySelector('.contaienr_list_tag');
    const addCategoriesLink = document.querySelector('.addCategoriesLink');

    const categoriesInfo = document.querySelectorAll('.nameCateory');
    let category = []
    
    categoriesInfo.forEach((name) => {
        category.push(name.textContent)
    })
    
    let get_logo_url = new URL(url)
    let logo_url = get_logo_url.hostname
    
   try {
        const { data: { user } } = await supabase.auth.getUser();

        if(!user) return alert('Usuario no Autenticado')

        const { error } = await supabase.from('bookmarks').insert([{
            title: title,
            url: url,
            description: description,
            logo_url: logo_url,
            category: category,
            user_id: user.id,
        }]);

        if(error){
            alert(`Error en el envio:, ${error.message}`)
            return
        }

        //Refrescar la interfaz
        cards_Bookmarks.innerHTML = '';
        contaienr_list_tag.innerHTML = '';
        addCategoriesLink.innerHTML = '';
        resetInputsValue ();
        getCurrentData ();
        verificateCards ()

   } catch (error) {
        console.log(`Ocurrio un error en el envio: ${error}`)
   }
}

async function getCurrentData () {
    try {
        const {data: { user }} = await supabase.auth.getUser();

        const {data: bookmarks, error} = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_archived', false)
            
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

        filterWithCheckboxAndInput ()
        getDeleteCurrent ()
        archivedCardUrl ()
        verificateCards ()

    } catch (error) {
        console.log(error)
    }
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
        <i class="ri-pushpin-2-line"></i>
   </button>
</div>
    `

    cards_Bookmarks.appendChild(card)
}

async function DeleteBookmark (idCard) {
    try {
        const cards_Bookmarks = document.querySelector('.cards_Bookmarks');
        const contaienr_list_tag = document.querySelector('.contaienr_list_tag');

        const { error } = await supabase
            .from('bookmarks')
            .delete()
            .eq('id', idCard)

        if(error){
            throw error
        }

        cards_Bookmarks.innerHTML = '';
        contaienr_list_tag.innerHTML = '';
        getCurrentData ();

    } catch (error) {
        console.error("Error al eliminar el marcador:", error.message);
        alert("No se pudo eliminar el marcador. Revisa las políticas RLS.");
    }
}

function getDeleteCurrent () {
    const btn_DeleteBookmark = document.querySelectorAll('.btn_DeleteBookmark');

    btn_DeleteBookmark.forEach((btn) => {
        btn.addEventListener('click', async () => {
            const getIDCurrent = btn.dataset.id
            
            await DeleteBookmark(getIDCurrent)
            
            window.location.reload()
        })
    })
}

async function getArchivedCurrent (idCard) {
    try {
        const { error } = await supabase
            .from('bookmarks')
            .update({ is_archived: true})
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

function archivedCardUrl () {
    const btn_Arcived = document.querySelectorAll('.btn_Arcived');

    btn_Arcived.forEach((btn, index) => {
        btn.addEventListener('click', async () => {
            const currentId = btn.dataset.id;

            await getArchivedCurrent(currentId)

            windows.location.reload()
        })
    })
}

function verificateCards () {
    const cards = document.querySelectorAll('.card');
    const message = document.querySelector('.wrapperNoTHereCards');
    const containerCard = document.querySelector('.sectionCards');

    if(!cards.length){
        containerCard.style.display = 'none'
        message.classList.add('container_View2')
    }else{
        message.style.display = 'none'
        containerCard.style.display = 'flex'
    }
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

    const btnAddLinkDates = document.querySelector('.btnAddLinkDates');
    const btnAddCategoryInfo = document.querySelector('.btnAddCategoryInfo');
    
    btnAddLinkDates.addEventListener('click', getDataLinks)
    btnAddCategoryInfo.addEventListener('click', agreeCategoriesOfLink)

    activeModalCreateLink ()
    optionInputCategory ()
    getCurrentData ()
})