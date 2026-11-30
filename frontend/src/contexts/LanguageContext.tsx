'use client';

import React, { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Language = 'fr' | 'uk' | 'ru' | 'en';

const translations = {
  en: {
    'language.label': 'Language',
    'social.follow': 'Follow us on',
    'navbar.services': 'Services',
    'navbar.gallery': 'Gallery',
    'navbar.bookVisit': 'Book a visit',
    'navbar.lightMode': 'Switch to light mode',
    'navbar.darkMode': 'Switch to dark mode',
    'navbar.paradise': 'PARADIS DES ANIMAUX',
    'hero.badge': 'Personal Stylist for Dogs',
    'hero.description': 'Professional grooming, specialized dental care, and relaxing ozone spa therapy for your companion in Cagnes-sur-Mer.',
    'hero.book': 'Book a visit',
    'certificates.title': 'Gift cards',
    'certificates.subtitle': 'Give the gift of care and relaxation.',
    'certificates.viewAll': 'View all gift cards',
    'certificates.slides': 'Gift card slides',
    'services.title': 'Our services',
    'services.subtitle': 'Complete care for your beloved dogs',
    'services.before': 'Before',
    'services.after': 'After',
    'gallery.title': 'Salon gallery',
    'gallery.subtitle': 'Moments of care, grooming, and beauty',
    'locations.title': 'Our salons',
    'locations.subtitle': 'Find the salon that suits you',
    'locations.team': 'Team:',
    'locations.view': 'View salon',
    'locations.communication': 'We speak Russian/Ukrainian/French/English',
    'footer.copyright': 'Ambiance Canine and Paradise des Animaux. All rights reserved.',
    'common.back': 'Back',
    'common.address': 'Address',
    'common.viewMaps': 'View on Google Maps',
    'common.collaboration': 'Collaboration',
    'common.viewInstagram': 'View Instagram profile',
    'common.contact': 'Contact',
    'common.knownFor': 'Known for',
    'common.groomers': 'Available groomers',
    'common.worksAt': 'Works at',
    'common.location_one': 'salon',
    'common.location_many': 'salons',
    'common.noGroomers': 'No groomers are currently assigned to this salon.',
    'common.loadingServices': 'Unable to load services.',
    'common.loadingGallery': 'Unable to load the gallery.',
    'common.loadingLocations': 'Unable to load salons.',
    'common.loadingCertificates': 'Unable to load gift cards.',
    'common.lightboxGallery': 'Gallery',
    'certificateDetail.subtitle': 'Give the gift of care and relaxation.',
    'service.creative.title': 'Creative grooming',
    'service.creative.subtitle': 'Hygiene, wellbeing, and creativity',
    'service.creative.description': 'Discover our personalized services, tailored to your dog’s needs.',
    'service.teeth.title': 'Teeth brushing',
    'service.teeth.subtitle': 'Dental hygiene and care',
    'service.teeth.description': 'Gentle dental care to help maintain your dog’s healthy teeth and gums.',
    'service.grooming.title': 'PROFESSIONAL GROOMING & STYLING',
    'service.grooming.subtitle': 'The beauty of every breed is an art in the hands of a skilled groomer.',
    'service.grooming.description': 'At Ambiance Canine, we create impeccable looks that highlight the natural beauty and unique personality of every pet.\n\nWe provide professional grooming and haircuts for dogs of all breeds and sizes, taking into account coat type, anatomy, breed standards and each owner’s preferences.\n\nFrom elegant everyday grooming to stunning show-ready looks, we pay attention to every detail.\n\nOur specialities:\n\n • Haircuts for Maltipoos, Poodles, Shih Tzus, Pomeranians and many other breeds.\n • Breed-specific grooming in accordance with breed standards.\n • Show grooming and preparation for competitions.\n • Creative grooming and contemporary styles.\n • Personalised styling tailored to each pet’s individual characteristics.\n\nOur philosophy is not simply to groom, but to bring out every pet’s beauty while preserving coat health, comfort and individuality.',
    'service.cat.title': 'PROFESSIONAL CAT GROOMING',
    'service.cat.subtitle': 'A beautiful, shiny coat and care in every detail.',
    'service.cat.description': 'At Ambiance Canine, we provide professional grooming services for cats, helping maintain the beauty, cleanliness and health of their coats.\n\nThorough brushing, professional bathing and gentle drying help remove dead hair and restore the coat’s natural softness, lightness and beautiful shine.\n\nOur services include:\n• Thorough brushing and undercoat removal.\n• Professional bathing with specially selected products.\n• Gentle drying and coat care.\n• Careful mat and tangle removal.\n• Hair clipping according to the owner’s preferences.\n\nIf your cat has severe matting or someone in the family suffers from cat allergies, we can offer a gentle and appropriate coat clipping or shave — always according to the owner’s wishes and with their approval.\n\nOur goal is a beautiful, well-groomed coat, a comfortable and happy cat, and satisfied owners!',
    'service.spa.title': 'OZONE SPA TREATMENT',
    'service.spa.subtitle': 'A special moment of care and well-being for your pet’s skin and coat.',
    'service.spa.description': 'An ozone SPA bath is a unique treatment that transforms an ordinary bath into a luxurious beauty and grooming ritual.\n\nOzonated water helps gently cleanse the skin and coat, helps reduce unpleasant odours and leaves your pet feeling fresh and clean.\n\nCombined with professional grooming products, this SPA treatment helps improve the appearance of the coat, leaving it softer, silkier and beautifully shiny.\n\nBenefits of Ozone SPA:\n• Deep cleansing of the skin and coat.\n• Helps reduce unpleasant odours.\n• Removes dirt and excess oil.\n• Supports skin care and improves coat appearance.\n• Leaves the coat soft, silky and naturally shiny.\n• A pleasant and relaxing experience for your pet.\n\nAmbiance Canine SPA — more than just a bath. A special grooming experience where beauty meets well-being!',
    'certificate.spa.title': 'Ozone spa gift card',
    'certificate.spa.description': 'Give your dog a revitalizing ozone spa session. This oxygenating, purifying treatment nourishes the coat and provides deep relaxation, making it ideal for sensitive skin.',
    'certificate.credit.title': '€50 gift card',
    'certificate.credit.description': 'A €50 credit valid for any grooming or spa service. Give the gift of personalized care at our salons in Cagnes-sur-Mer and Nice.',
  },
  fr: {
    'language.label': 'Langue',
    'social.follow': 'Suivez-nous sur',
    'navbar.services': 'Services',
    'navbar.gallery': 'Galerie',
    'navbar.bookVisit': 'Prendre rendez-vous',
    'navbar.lightMode': 'Passer en mode clair',
    'navbar.darkMode': 'Passer en mode sombre',
    'navbar.paradise': 'PARADIS DES ANIMAUX',
    'hero.badge': 'Personal Stylist for Dogs',
    'hero.description': 'Toilettage professionnel, soins dentaires spécialisés et thérapie relaxante au spa à l’ozone, conçus pour votre compagnon à Cagnes-sur-Mer.',
    'hero.book': 'Réserver une visite',
    'certificates.title': 'Cartes cadeaux',
    'certificates.subtitle': 'Offrez un moment de soin et de détente.',
    'certificates.viewAll': 'Voir toutes les cartes cadeaux',
    'certificates.slides': 'Diapositives des cartes cadeaux',
    'services.title': 'Nos services',
    'services.subtitle': 'Des soins complets pour vos chiens bien-aimés',
    'services.before': 'Avant',
    'services.after': 'Après',
    'gallery.title': 'Galerie du salon',
    'gallery.subtitle': 'Des moments de soin, de toilettage et de beauté',
    'locations.title': 'Nos salons',
    'locations.subtitle': 'Trouvez le salon qui vous convient',
    'locations.team': 'Équipe :',
    'locations.view': 'Voir le salon',
    'locations.communication': 'Nous parlons russe/ukrainien/français/anglais',
    'footer.copyright': 'Ambiance Canine et Paradise des Animaux. Tous droits réservés.',
    'common.back': 'Retour',
    'common.address': 'Adresse',
    'common.viewMaps': 'Voir sur Google Maps',
    'common.collaboration': 'Collaboration',
    'common.viewInstagram': 'Voir le profil Instagram',
    'common.contact': 'Contact',
    'common.knownFor': 'Réputé pour',
    'common.groomers': 'Toiletteurs disponibles',
    'common.worksAt': 'Travaille dans',
    'common.location_one': 'salon',
    'common.location_many': 'salons',
    'common.noGroomers': 'Aucun toiletteur n’est actuellement affecté à ce salon.',
    'common.loadingServices': 'Impossible de charger les services.',
    'common.loadingGallery': 'Impossible de charger la galerie.',
    'common.loadingLocations': 'Impossible de charger les salons.',
    'common.loadingCertificates': 'Impossible de charger les cartes cadeaux.',
    'common.lightboxGallery': 'Galerie',
    'certificateDetail.subtitle': 'Offrez un moment de soin et de détente.',
    'service.creative.title': 'Toilettage créatif',
    'service.creative.subtitle': 'Hygiène, bien-être et créativité',
    'service.creative.description': 'Découvrez nos services personnalisés, adaptés aux besoins de votre chien.',
    'service.teeth.title': 'Brossage des dents',
    'service.teeth.subtitle': 'Hygiène et soins dentaires',
    'service.teeth.description': 'Des soins dentaires doux pour préserver la santé des dents et des gencives de votre chien.',
    'service.grooming.title': 'TOILETTAGE PROFESSIONNEL ET COUPES',
    'service.grooming.subtitle': 'La beauté de chaque race est un art entre les mains de nos toiletteurs.',
    'service.grooming.description': 'Chez Ambiance Canine, nous créons des looks impeccables qui mettent en valeur la beauté naturelle et la personnalité de chaque animal.\n\nNous réalisons des coupes professionnelles pour les chiens de toutes races et de toutes tailles, en tenant compte de la nature du pelage, de la morphologie, des standards de race et des souhaits de chaque propriétaire.\n\nDe la coupe élégante du quotidien au look d’exposition spectaculaire, chaque détail compte.\n\nNos spécialités :\n\n • Coupes pour Maltipoos, Caniches, Shih Tzus, Spitz et bien d’autres races.\n • Toilettage selon les standards de chaque race.\n • Toilettage d’exposition et préparation aux concours.\n • Coupes créatives et styles modernes.\n • Conseils personnalisés pour choisir le style le mieux adapté à chaque animal.\n\nNotre philosophie : ne pas simplement toiletter, mais révéler la beauté de chaque animal, tout en préservant la santé de son pelage, son confort et son individualité.',
    'service.cat.title': 'TOILETTAGE PROFESSIONNEL POUR CHATS',
    'service.cat.subtitle': 'Un pelage sublime et brillant, avec une attention portée à chaque détail.',
    'service.cat.description': 'Chez Ambiance Canine, nous proposons des soins professionnels pour les chats afin de préserver la beauté, la propreté et la santé de leur pelage.\n\nUn brossage minutieux, un bain professionnel et un séchage tout en douceur permettent d’éliminer les poils morts et de redonner au pelage légèreté, douceur et éclat naturel.\n\nNos prestations :\n• Brossage approfondi et élimination du sous-poil.\n• Bain professionnel avec des produits adaptés.\n• Séchage délicat et soins du pelage.\n• Démêlage et retrait soigneux des nœuds.\n• Coupe du pelage selon les souhaits du propriétaire.\n\nEn cas de nœuds importants ou si des membres de la famille sont allergiques aux poils de chat, nous pouvons proposer une tonte douce et adaptée, uniquement selon les souhaits et avec l’accord du propriétaire.\n\nNotre objectif : un pelage magnifique et soigné, un chat à l’aise et des propriétaires satisfaits !',
    'service.spa.title': 'SPA À L’OZONE',
    'service.spa.subtitle': 'Un véritable moment de bien-être et de soin pour la peau et le pelage de votre compagnon.',
    'service.spa.description': 'Le bain SPA à l’ozone est un soin particulier qui transforme un simple bain en un véritable rituel de beauté et de bien-être.\n\nL’eau ozonée aide à nettoyer délicatement la peau et le pelage, contribue à réduire les mauvaises odeurs et procure une agréable sensation de fraîcheur et de propreté.\n\nAssocié à des cosmétiques professionnels, ce soin SPA aide à améliorer l’aspect du pelage, en le rendant plus doux, soyeux et brillant.\n\nLes bienfaits du SPA à l’ozone :\n• Nettoyage en profondeur de la peau et du pelage.\n• Aide à éliminer les mauvaises odeurs.\n• Élimination des impuretés et de l’excès de sébum.\n• Soin de la peau et amélioration de l’aspect du pelage.\n• Pelage plus doux, soyeux et naturellement brillant.\n• Un agréable moment de détente et de bien-être pour votre compagnon.\n\nAmbiance Canine SPA — bien plus qu’un bain. Un soin d’exception où beauté et plaisir se rencontrent !',
    'certificate.spa.title': 'Bon cadeau spa à l’ozone',
    'certificate.spa.description': 'Offrez à votre chien une séance de spa à l’ozone revitalisante. Ce soin oxygénant et purifiant nourrit le poil et procure une détente profonde, idéal pour les peaux sensibles.',
    'certificate.credit.title': 'Bon cadeau de 50 euros',
    'certificate.credit.description': 'Un crédit de 50 € valable pour tout service de toilettage ou de spa. Offrez un moment de soin personnalisé dans nos salons de Cagnes-sur-Mer et de Nice.',
  },
  uk: {
    'language.label': 'Мова',
    'social.follow': 'Стежте за нами у',
    'navbar.services': 'Послуги',
    'navbar.gallery': 'Галерея',
    'navbar.bookVisit': 'Записатися',
    'navbar.lightMode': 'Увімкнути світлу тему',
    'navbar.darkMode': 'Увімкнути темну тему',
    'navbar.paradise': 'PARADIS DES ANIMAUX',
    'hero.badge': 'Personal Stylist for Dogs',
    'hero.description': 'Професійний грумінг, спеціалізоване чищення зубів і розслаблювальна озонова спа-терапія для вашого улюбленця в Cagnes-sur-Mer.',
    'hero.book': 'Записатися на візит',
    'certificates.title': 'Подарункові сертифікати',
    'certificates.subtitle': 'Подаруйте турботу та відпочинок.',
    'certificates.viewAll': 'Переглянути всі сертифікати',
    'certificates.slides': 'Слайди сертифікатів',
    'services.title': 'Наші послуги',
    'services.subtitle': 'Комплексний догляд за вашими улюбленими собаками',
    'services.before': 'До',
    'services.after': 'Після',
    'gallery.title': 'Галерея салону',
    'gallery.subtitle': 'Моменти турботи, грумінгу та краси',
    'locations.title': 'Наші салони',
    'locations.subtitle': 'Оберіть зручний для вас салон',
    'locations.team': 'Команда:',
    'locations.view': 'Переглянути салон',
    'locations.communication': 'Розмовляємо російською/українською/французькою/англійською',
    'footer.copyright': 'Ambiance Canine та Paradise des Animaux. Усі права захищено.',
    'common.back': 'Назад',
    'common.address': 'Адреса',
    'common.viewMaps': 'Переглянути на Google Maps',
    'common.collaboration': 'Співпраця',
    'common.viewInstagram': 'Переглянути профіль в Instagram',
    'common.contact': 'Контакти',
    'common.knownFor': 'Відомий завдяки',
    'common.groomers': 'Доступні грумери',
    'common.worksAt': 'Працює у',
    'common.location_one': 'салоні',
    'common.location_many': 'салонах',
    'common.noGroomers': 'До цього салону наразі не призначено грумерів.',
    'common.loadingServices': 'Не вдалося завантажити послуги.',
    'common.loadingGallery': 'Не вдалося завантажити галерею.',
    'common.loadingLocations': 'Не вдалося завантажити салони.',
    'common.loadingCertificates': 'Не вдалося завантажити сертифікати.',
    'common.lightboxGallery': 'Галерея',
    'certificateDetail.subtitle': 'Подаруйте турботу та відпочинок.',
    'service.creative.title': 'Креативний грумінг',
    'service.creative.subtitle': 'Гігієна, здоров’я та креативний дизайн',
    'service.creative.description': 'Ознайомтеся з індивідуальними послугами відповідно до потреб вашого собаки.',
    'service.teeth.title': 'Чищення зубів',
    'service.teeth.subtitle': 'Гігієна та догляд за зубами',
    'service.teeth.description': 'Делікатний догляд допомагає підтримувати здоров’я зубів і ясен вашого собаки.',
    'service.grooming.title': 'ПРОФЕСІЙНИЙ ГРУМІНГ ТА СТРИЖКИ',
    'service.grooming.subtitle': 'Краса кожної породи — це мистецтво в руках майстра.',
    'service.grooming.description': 'В Ambiance Canine ми створюємо бездоганні образи, підкреслюючи природну красу та індивідуальність кожного улюбленця.\n\nМи виконуємо професійні стрижки собак різних порід і розмірів, враховуючи особливості шерсті, анатомію, стандарти породи та побажання власника.\n\nВід елегантної повсякденної стрижки до ефектного виставкового образу — ми приділяємо увагу кожній деталі.\n\nНаші спеціалізації:\n\n • Стрижки мальтіпу, пуделів, ши-тцу, шпіців та інших порід.\n • Породні стрижки з дотриманням стандартів.\n • Виставковий грумінг та підготовка собак до конкурсів.\n • Креативні та сучасні образи.\n • Індивідуальний підбір стилю з урахуванням особливостей кожного улюбленця.\n\nНаша філософія — не просто стригти, а створювати красу, зберігаючи здоров’я шерсті, комфорт та індивідуальність вашого улюбленця.',
    'service.cat.title': 'ПРОФЕСІЙНИЙ ГРУМІНГ КОТІВ',
    'service.cat.subtitle': 'Розкішна, блискуча шерсть та турбота в кожній деталі.',
    'service.cat.description': 'В Ambiance Canine ми пропонуємо професійний догляд за котами, допомагаючи зберегти красу, чистоту та здоров’я їхньої шерсті.\n\nРетельне вичісування, професійне купання та дбайливе сушіння допомагають видалити відмерлу шерсть, повернути їй легкість, м’якість і природний блиск.\n\nНаші послуги:\n• Ретельне вичісування та видалення підшерстя.\n• Професійне купання зі спеціальними засобами.\n• Дбайливе сушіння та догляд за шерстю.\n• Акуратне видалення ковтунів.\n• Стрижка шерсті за бажанням власника.\n\nЯкщо у котика є сильні ковтуни або в родині є люди з алергією на шерсть, ми можемо запропонувати акуратну стрижку або збривання шерсті — виключно за бажанням та погодженням із власником.\n\nНаша мета — красива, доглянута шерсть, комфорт улюбленця та задоволені господарі!',
    'service.spa.title': 'SPA-ДОГЛЯД З ОЗОНОМ',
    'service.spa.subtitle': 'Справжнє задоволення та турбота про шкіру й шерсть вашого улюбленця.',
    'service.spa.description': 'SPA-ванна з озоном — це особлива процедура, яка перетворює звичайне купання на справжній ритуал краси та догляду.\n\nОзонована вода допомагає делікатно очищати шкіру та шерсть, сприяє зменшенню неприємних запахів і дарує відчуття свіжості та чистоти.\n\nУ поєднанні з професійною косметикою SPA-процедура допомагає покращити зовнішній вигляд шерсті, робить її м’якшою, шовковистою та блискучою.\n\nПереваги SPA-догляду з озоном:\n• Глибоке очищення шкіри та шерсті.\n• Допомагає усувати неприємні запахи.\n• Видалення забруднень і надлишків шкірного сала.\n• Догляд за шкірою та покращення зовнішнього вигляду шерсті.\n• М’яккість, шовковистість і природний блиск.\n• Приємна процедура розслаблення та турботи про улюбленця.\n\nAmbiance Canine SPA — більше, ніж купання. Це особливий догляд, у якому краса поєднується із задоволенням!',
    'certificate.spa.title': 'Подарунковий сертифікат на озонове спа',
    'certificate.spa.description': 'Подаруйте собаці відновлювальний сеанс озонового спа. Очищувальний догляд насичує шкіру киснем і глибоко розслабляє, що особливо корисно для чутливої шкіри.',
    'certificate.credit.title': 'Подарунковий сертифікат на 50 євро',
    'certificate.credit.description': 'Сертифікат на 50 €, який можна використати для грумінгу чи спа-послуг. Подаруйте індивідуальний догляд у наших салонах у Кань-сюр-Мер і Ніцці.',
  },
  ru: {
    'language.label': 'Язык',
    'social.follow': 'Следите за нами в',
    'navbar.services': 'Услуги',
    'navbar.gallery': 'Галерея',
    'navbar.bookVisit': 'Записаться',
    'navbar.lightMode': 'Включить светлую тему',
    'navbar.darkMode': 'Включить тёмную тему',
    'navbar.paradise': 'PARADIS DES ANIMAUX',
    'hero.badge': 'Personal Stylist for Dogs',
    'hero.description': 'Профессиональный груминг, специализированная чистка зубов и расслабляющая озоновая спа-терапия для вашего питомца в Cagnes-sur-Mer.',
    'hero.book': 'Записаться на визит',
    'certificates.title': 'Подарочные сертификаты',
    'certificates.subtitle': 'Подарите заботу и отдых.',
    'certificates.viewAll': 'Посмотреть все сертификаты',
    'certificates.slides': 'Слайды подарочных сертификатов',
    'services.title': 'Наши услуги',
    'services.subtitle': 'Комплексный уход за вашими любимыми собаками',
    'services.before': 'До',
    'services.after': 'После',
    'gallery.title': 'Галерея салона',
    'gallery.subtitle': 'Моменты заботы, груминга и красоты',
    'locations.title': 'Наши салоны',
    'locations.subtitle': 'Выберите удобный для вас салон',
    'locations.team': 'Команда:',
    'locations.view': 'Посмотреть салон',
    'locations.communication': 'Говорим на русском/украинском/французском/английском',
    'footer.copyright': 'Ambiance Canine и Paradise des Animaux. Все права защищены.',
    'common.back': 'Назад',
    'common.address': 'Адрес',
    'common.viewMaps': 'Открыть в Google Maps',
    'common.collaboration': 'Сотрудничество',
    'common.viewInstagram': 'Открыть профиль в Instagram',
    'common.contact': 'Контакты',
    'common.knownFor': 'Известен благодаря',
    'common.groomers': 'Доступные грумеры',
    'common.worksAt': 'Работает в',
    'common.location_one': 'салоне',
    'common.location_many': 'салонах',
    'common.noGroomers': 'К этому салону пока не прикреплены грумеры.',
    'common.loadingServices': 'Не удалось загрузить услуги.',
    'common.loadingGallery': 'Не удалось загрузить галерею.',
    'common.loadingLocations': 'Не удалось загрузить салоны.',
    'common.loadingCertificates': 'Не удалось загрузить сертификаты.',
    'common.lightboxGallery': 'Галерея',
    'certificateDetail.subtitle': 'Подарите заботу и отдых.',
    'service.creative.title': 'Креативный груминг',
    'service.creative.subtitle': 'Гигиена, здоровье и креативный дизайн',
    'service.creative.description': 'Ознакомьтесь с индивидуальными услугами с учётом потребностей вашей собаки.',
    'service.teeth.title': 'Чистка зубов',
    'service.teeth.subtitle': 'Гигиена и уход за зубами',
    'service.teeth.description': 'Бережный уход помогает сохранить здоровье зубов и дёсен вашей собаки.',
    'service.grooming.title': 'ПРОФЕССИОНАЛЬНЫЙ ГРУМИНГ И СТРИЖКИ',
    'service.grooming.subtitle': 'Красота каждой породы — искусство в руках мастера.',
    'service.grooming.description': 'В Ambiance Canine мы создаём безупречные образы, подчёркивая природную красоту и индивидуальность каждого питомца.\n\nМы выполняем профессиональные стрижки для собак разных пород и размеров, подбирая стиль с учётом особенностей шерсти, анатомии, стандартов породы и пожеланий владельца.\n\nОт элегантной повседневной стрижки до эффектного выставочного образа — мы уделяем внимание каждой детали.\n\nНаши специализации:\n\n • Стрижки мальтипу, пуделей, ши-тцу, шпицев и других пород.\n • Породные стрижки с соблюдением стандартов.\n • Выставочный груминг и подготовка собак к конкурсам.\n • Креативные и современные образы.\n • Индивидуальный подбор стиля с учётом особенностей питомца.\n\nНаша философия — не просто стричь, а создавать красоту, сохраняя здоровье шерсти, комфорт и индивидуальность вашего любимца.',
    'service.cat.title': 'ПРОФЕССИОНАЛЬНЫЙ ГРУМИНГ КОШЕК',
    'service.cat.subtitle': 'Роскошная, блестящая шерсть и забота в каждой детали.',
    'service.cat.description': 'В Ambiance Canine мы предлагаем профессиональный уход за кошками, помогая сохранить красоту, чистоту и здоровье их шерсти.\n\nТщательное вычёсывание, профессиональное купание и бережная сушка позволяют удалить отмершую шерсть, вернуть шерсти лёгкость, мягкость и естественный блеск.\n\nНаши услуги:\n• Глубокое вычёсывание и удаление подшёрстка.\n• Профессиональное купание с использованием специальных средств.\n• Бережная сушка и уход за шерстью.\n• Аккуратное удаление колтунов.\n• Стрижка шерсти по желанию владельца.\n\nЕсли у кошки есть сильные колтуны или в семье есть люди с аллергией на шерсть, мы можем предложить аккуратную стрижку или сбривание шерсти — исключительно по желанию и согласованию с владельцем.\n\nНаша цель — красивая, ухоженная шерсть, комфорт питомца и довольные хозяева!',
    'service.spa.title': 'SPA-УХОД С ОЗОНОМ',
    'service.spa.subtitle': 'Настоящее удовольствие и забота о здоровье кожи и шерсти вашего питомца.',
    'service.spa.description': 'SPA-ванна с озоном — это особенная процедура, которая превращает обычное купание в настоящий ритуал красоты и ухода.\n\nОзонированная вода помогает мягко очищать кожу и шерсть, способствует уменьшению неприятных запахов и дарит ощущение свежести и чистоты.\n\nВ сочетании с профессиональной косметикой SPA-процедура помогает улучшить внешний вид шерсти, сделать её более мягкой, шелковистой и блестящей.\n\nПреимущества SPA-ухода с озоном:\n• Глубокое очищение кожи и шерсти.\n• Помощь в устранении неприятных запахов.\n• Удаление загрязнений и излишков кожного сала.\n• Уход за кожей и улучшение внешнего вида шерсти.\n• Мягкость, шелковистость и естественный блеск.\n• Приятная процедура расслабления и заботы о питомце.\n\nAmbiance Canine SPA — больше, чем купание. Это особенный уход, в котором красота встречается с удовольствием!',
    'certificate.spa.title': 'Подарочный сертификат на озоновое спа',
    'certificate.spa.description': 'Подарите собаке восстанавливающий сеанс озонового спа. Очищающий уход насыщает кожу кислородом и дарит глубокое расслабление, особенно полезное для чувствительной кожи.',
    'certificate.credit.title': 'Подарочный сертификат на 50 евро',
    'certificate.credit.description': 'Сертификат на 50 €, который можно использовать для груминга или спа-процедур. Подарите индивидуальный уход в наших салонах в Кань-сюр-Мер и Ницце.',
  },
} as const;

type TranslationKey = keyof typeof translations.fr;

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('fr');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage === 'fr' || savedLanguage === 'uk' || savedLanguage === 'ru' || savedLanguage === 'en') {
      startTransition(() => setLanguageState(savedLanguage));
    }
  }, []);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    localStorage.setItem('language', nextLanguage);
    document.documentElement.lang = nextLanguage;
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback((key: TranslationKey) => translations[language][key], [language]);
  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

export function translateCertificateText(
  key: string,
  field: 'title' | 'description',
  fallback: string,
  language: Language,
): string {
  const certificateKey = key.startsWith('spa-ozon')
    ? 'spa'
    : key.startsWith('gift-50')
      ? 'credit'
      : null;
  if (!certificateKey) return fallback;
  const translationKey = `certificate.${certificateKey}.${field}` as TranslationKey;
  return translations[language][translationKey] || fallback;
}

export function translateServiceText(
  key: string,
  field: 'title' | 'subtitle' | 'description',
  fallback: string,
  language: Language,
): string {
  const serviceKey = key === 'creative-design'
    ? 'creative'
    : key === 'teeth-brushing'
      ? 'teeth'
      : key === 'professional-grooming'
        ? 'grooming'
        : key === 'cat-grooming'
          ? 'cat'
          : key === 'ozone-spa'
            ? 'spa'
            : null;
  if (!serviceKey) return fallback;
  const translationKey = `service.${serviceKey}.${field}` as TranslationKey;
  return translations[language][translationKey] || fallback;
}
