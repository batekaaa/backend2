document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('generateBtn');
    const content = document.getElementById('content');

    console.log("System: Script connected and ready.");

    btn.addEventListener('click', async () => {
        console.log("System: Requesting profile...");
        
        // 1. Сразу меняем кнопку, чтобы видеть, что клик прошел
        btn.disabled = true;
        btn.textContent = '⌛ Searching...';

        try {
            const response = await fetch('/api/profile');
            
            if (!response.ok) {
                throw new Error('Server is having trouble (Check VS Code terminal)');
            }
            
            const data = await response.json();
            console.log("System: Data received:", data);

            // 2. Показываем скрытый блок
            content.classList.remove('hidden');

            // 3. Заполняем карточку человека
            document.getElementById('userCard').innerHTML = `
                <img src="${data.user.photo}" alt="Avatar" style="border-radius: 50%; width: 100px; border: 3px solid #007bff;">
                <h2>${data.user.fullName}</h2>
                <p><strong>Age:</strong> ${data.user.age}</p>
                <p><strong>Location:</strong> ${data.user.address}</p>
            `;

            // 4. Заполняем карточку страны и валюты
            document.getElementById('countryCard').innerHTML = `
                <h3>${data.user.country}</h3>
                <img src="${data.country.flag}" style="width: 120px; border: 1px solid #ddd; margin: 10px 0;">
                <p><strong>Capital:</strong> ${data.country.capital}</p>
                <div style="background: #f8f9fa; padding: 10px; border-radius: 8px; margin-top: 10px;">
                    <p>1 ${data.country.currency} = ${data.rates.toUSD} USD</p>
                    <p>1 ${data.country.currency} = ${data.rates.toKZT} KZT</p>
                </div>
            `;

            // 5. Заполняем новости
            const newsList = document.getElementById('newsList');
            if (data.news && data.news.length > 0) {
                newsList.innerHTML = data.news.map(art => `
                    <div style="margin-bottom: 12px; border-left: 3px solid #007bff; padding-left: 10px;">
                        <a href="${art.url}" target="_blank" style="text-decoration: none; color: #333; font-weight: bold;">
                            ${art.title}
                        </a>
                    </div>
                `).join('');
            } else {
                newsList.innerHTML = '<p>No news available right now.</p>';
            }

        } catch (error) {
            console.error('System Error:', error);
            alert('Error: ' + error.message);
        } finally {
            // Возвращаем кнопку в рабочее состояние
            btn.textContent = 'Generate Character';
            btn.disabled = false;
        }
    });
});