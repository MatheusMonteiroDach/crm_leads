# 📊 CRM Leads Management

![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/MatheusMonteiroDach/crm_leads)
![Top language](https://img.shields.io/github/languages/top/MatheusMonteiroDach/crm_leads)

Um sistema completo de CRM (Customer Relationship Management) projetado para capturar, rastrear e gerenciar leads de forma eficiente. Construído com uma arquitetura dividida entre Front-end e Back-end, focado em performance e facilidade de manutenção.

## 🎯 Visão Geral do Projeto

O **CRM Leads** foi desenvolvido para otimizar o funil de vendas e a gestão de contatos comerciais. A aplicação permite o registro de novos leads, acompanhamento de status e organização de dados críticos para estratégias de conversão.

## 🏗️ Arquitetura e Estrutura de Diretórios

O projeto segue uma separação clara de responsabilidades (SoC - Separation of Concerns), dividindo a interface do usuário da lógica de negócios e persistência de dados.

```text
📦 crm_leads
 ┣ 📂 backend/       # Lógica de servidor, rotas da API e conexão com banco de dados
 ┣ 📂 frontend/      # Assets estáticos, views e lógica de interface
 ┣ 📜 index.html     # Ponto de entrada da aplicação web
 ┣ 📜 style.css      # Estilização global e design system
 ┗ 📜 script.js      # Lógica de cliente (Client-side JS) e consumo da API
